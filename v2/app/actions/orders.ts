'use server';

import { prisma } from '@/lib/prisma';
import { generateOrderId } from '@/utils/order-id';
import { revalidatePath } from 'next/cache';
import { createOrderSchema, updateStatusSchema, shopDecisionSchema } from '@/lib/schemas';
import { pushOrderToShop } from '@/lib/webhook-service';
import { sendInteractiveShopMessage } from '@/lib/whatsapp-service';

const STATUS_FLOW: Record<string, string[]> = {
  pending:    ['accepted', 'rejected', 'cancelled'],
  accepted:    ['preparing', 'rejected', 'cancelled'],
  preparing:   ['ready', 'cancelled'],
  ready:       ['completed', 'cancelled'],
  completed:   [],
  rejected:    [],
  cancelled:   []
};

export async function createOrder(input: any) {
  // 1. Validate Structure with Zod
  const validated = createOrderSchema.safeParse(input);
  if (!validated.success) {
    throw new Error(`Validation Error: ${validated.error.errors.map(e => e.message).join(', ')}`);
  }

  const { customerName, phone, shopId, items: inputItems, deliveryType, location, notes } = validated.data;

  // 🛡️ ZERO-TRUST PROTECTION: Fetch official prices from DB to prevent tampering
  const productIds = inputItems.map(item => item.productId);
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: productIds } }
  });

  if (dbProducts.length !== productIds.length) {
    throw new Error("One or more Product IDs in the cart are invalid.");
  }

  // 🛡️ RE-CALCULATE: Use DB prices, not frontend prices
  const verifiedItems = inputItems.map(item => {
    const product = dbProducts.find((p: any) => p.id === item.productId)!;
    return {
      productId: item.productId,
      name: product.name,
      price: product.price, // Use DB price
      qty: item.qty,
      subtotal: product.price * item.qty
    };
  });

  const total = verifiedItems.reduce((sum: number, i: any) => sum + i.subtotal, 0);

  // 2. Transact: Upsert Customer + Create Order + Log
  const order = await prisma.$transaction(async (tx: any) => {
    const customer = await tx.customer.upsert({
      where: { phone },
      update: { name: customerName },
      create: { name: customerName, phone }
    });

    const newOrder = await tx.order.create({
      data: {
        orderId: generateOrderId(),
        shopId,
        customerId: customer.id,
        items: verifiedItems as any,
        total,
        deliveryType,
        location,
        notes,
        logs: {
          create: {
            status: 'pending',
            actor: 'system',
            notes: 'Order placed and verified by server'
          }
        }
      }
    });

    return newOrder;
  });

  revalidatePath('/admin');
  revalidatePath('/shop');

  // 🛡️ SYNC: Push to external shop system (Async, non-blocking)
  const shop = await prisma.shop.findUnique({ where: { id: shopId } });
  
  if (shop) {
    // Include customer relationship for the filter
    const orderWithCustomer = await prisma.order.findUnique({
      where: { id: order.id },
      include: { customer: true }
    });

    if (orderWithCustomer) {
      if ((shop as any).webhookUrl) {
        pushOrderToShop(orderWithCustomer, shop);
      }
      
      // 📱 WHATSAPP INTEGRATION: Send Interactive Message
      sendInteractiveShopMessage(orderWithCustomer, shop.contact).catch(console.error);
    }
  }

  return order;
}

export async function updateOrderStatus(orderId: string, newStatus: string, actor: string, notes?: string) {
  const validated = updateStatusSchema.safeParse({ orderId, newStatus, actor, notes });
  if (!validated.success) {
    throw new Error(`Validation Error: ${validated.error.errors.map(e => e.message).join(', ')}`);
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Order not found");

  if (!STATUS_FLOW[order.status].includes(newStatus)) {
    throw new Error(`Invalid transition: Cannot move from ${order.status} to ${newStatus}`);
  }

  const updatedOrder = await prisma.$transaction(async (tx: any) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: newStatus,
        fulfillmentStatus: newStatus === 'completed' ? 'DONE' : 'IN PROGRESS',
        logs: {
          create: {
            status: newStatus,
            actor,
            notes: notes || `Status updated to ${newStatus}`
          }
        }
      }
    });
    return updated;
  });

  revalidatePath('/admin');
  revalidatePath('/shop');
  revalidatePath(`/track/${order.orderId}`);
  return updatedOrder;
}

export async function shopDecision(orderId: string, decision: 'accepted' | 'rejected' | 'modified') {
  const validated = shopDecisionSchema.safeParse({ orderId, decision });
  if (!validated.success) {
    throw new Error(`Validation Error: ${validated.error.errors.map(e => e.message).join(', ')}`);
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Order not found");

  if (order.status !== 'pending') throw new Error("Shop can only decide on pending orders");

  const finalStatus = decision === 'modified' ? 'accepted' : decision;

  const updatedOrder = await prisma.$transaction(async (tx: any) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: finalStatus,
        logs: {
          create: {
            status: finalStatus,
            actor: 'shop',
            notes: `Shop ${decision} the order`
          }
        }
      }
    });
    return updated;
  });

  revalidatePath('/admin');
  revalidatePath('/shop');
  return updatedOrder;
}
