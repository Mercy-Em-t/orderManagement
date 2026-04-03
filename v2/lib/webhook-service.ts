import { Order, Shop } from '@prisma/client';

/**
 * Service to push order notifications to external shop systems.
 * Implements the Privacy Guard by stripping sensitive customer data.
 */

export async function pushOrderToShop(order: any, shop: any) {
  if (!shop.webhookUrl) return;

  try {
    // 🛡️ PRIVACY FILTER: Remove sensitive data before pushing to external shop
    const filteredOrder = {
      orderId: order.orderId,
      customerName: order.customer.name, // Only name, no phone/email
      items: order.items.map((item: any) => ({
        name: item.name,
        qty: item.qty
      })),
      timestamp: order.createdAt,
      type: 'NEW_ORDER_SYNC'
    };

    console.log(`📡 Pushing order ${order.orderId} to shop ${shop.name} at ${shop.webhookUrl}`);

    const response = await fetch(shop.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-source': 'Centralized-Order-System'
      },
      body: JSON.stringify(filteredOrder)
    });

    if (!response.ok) {
      console.warn(`⚠️ Webhook failed for shop ${shop.name}: ${response.statusText}`);
    }

  } catch (error) {
    console.error(`❌ Error pushing webhook for order ${order.orderId}:`, error);
    // We don't throw here to avoid blocking the user's order flow if a shop's server is down
  }
}
