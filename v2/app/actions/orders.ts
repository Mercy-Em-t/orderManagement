'use server';

import { prisma } from '@/lib/prisma';
import { generateOrderId } from '@/utils/order-id';
import { revalidatePath } from 'next/cache';
import { createOrderSchema, updateStatusSchema, shopDecisionSchema } from '@/lib/schemas';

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
  // 1. Validate Input
  const validated = createOrderSchema.safeParse(input);
  if (!validated.success) {
    throw new Error(`Validation Error: ${validated.error.errors.map(e => e.message).join(', ')}`);
  }

  const { customerName, phone, shopId, items, deliveryType, location, notes } = validated.data;
  const total = items.reduce((sum: number, i: any) => sum + i.subtotal, 0);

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
        items: items as any,
        total,
        deliveryType,
        location,
        notes,
        logs: {
          create: {
            status: 'pending',
            actor: 'system',
            notes: 'Order placed via portal/API'
          }
        }
      }
    });

    return newOrder;
  });

  revalidatePath('/admin');
  revalidatePath('/shop');
  return order;
}

export async function updateOrderStatus(orderId: string, newStatus: string, actor: string, notes?: string) {
  // 1. Validate Input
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
  // 1. Validate Input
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
