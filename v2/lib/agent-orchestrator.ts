import { prisma } from '@/lib/prisma';
import { sendInteractiveShopMessage, sendCustomerWhatsAppUpdate } from './whatsapp-service';

export const AgentOrchestrator = {
  
  /**
   * Called immediately upon order ingestion.
   */
  async onOrderInception(order: any, shop: any) {
    // 1. Log Agent taking control
    await prisma.statusLog.create({
      data: {
        orderId: order.id,
        status: order.status,
        actor: 'agent',
        notes: 'Agent intercepted new order. Calculating routing...'
      }
    });

    // 2. Dispatch Shop Alert
    await sendInteractiveShopMessage(order, shop.contact);
    
    // 3. Log Dispatch
    await prisma.statusLog.create({
      data: {
        orderId: order.id,
        status: order.status,
        actor: 'agent',
        notes: 'Dispatched automated WhatsApp request to Shop.'
      }
    });
  },

  /**
   * Called when a Shop owner clicks Accept or Reject
   */
  async onShopDecision(order: any, decision: string) {
    let customerMessage = "";

    if (decision === 'accepted') {
      customerMessage = `Hi ${order.customer.name}! We have great news. The Shop has ACCEPTED your order and is beginning preparations!`;
    } else if (decision === 'rejected') {
      customerMessage = `Hi ${order.customer.name}. Unfortunately, the Shop had to REJECT your order at this time. Refund protocols activated.`;
    } else {
      customerMessage = `Your order status has been updated by the Shop to: ${decision}`;
    }

    // Agent actively texts customer
    await sendCustomerWhatsAppUpdate(order, customerMessage);

    // Agent logs action
    await prisma.statusLog.create({
      data: {
        orderId: order.id,
        status: decision,
        actor: 'agent',
        notes: `Notified customer of Shop Decision: ${decision.toUpperCase()}`
      }
    });
  },

  /**
   * Called when the Admin manually pushes order through stages (ready, completed)
   */
  async onStatusChanged(order: any, newStatus: string) {
    let customerMessage = "";

    if (newStatus === 'ready') {
      customerMessage = `Your order #${order.orderId} is READY for pickup or delivery!`;
    } else if (newStatus === 'completed') {
      customerMessage = `Your order is COMPLETE. Thank you for using our network!`;
    }

    if (customerMessage) {
      await sendCustomerWhatsAppUpdate(order, customerMessage);
      await prisma.statusLog.create({
        data: {
          orderId: order.id,
          status: newStatus,
          actor: 'agent',
          notes: `Sent Customer automated status update: ${newStatus.toUpperCase()}`
        }
      });
    }
  }
};
