/**
 * Notification Templates
 * All communication templates for customer + shop messages.
 * Fill placeholders with real order data before sending.
 */

const CUSTOMER_TEMPLATES = {
  order_received: (data) =>
    `Hi ${data.customerName}, we received your order *${data.orderId}* from *${data.shopName}*. We're confirming it with the shop now. You'll hear from us shortly! 🛒`,

  order_accepted: (data) =>
    `✅ Great news! Order *${data.orderId}* has been accepted by *${data.shopName}* and is now being prepared. We'll notify you when it's ready.`,

  order_rejected: (data) =>
    `❌ Order *${data.orderId}* was rejected by *${data.shopName}*.${data.reason ? ' Reason: ' + data.reason : ''} Please contact us to modify or place a new order.`,

  order_modified: (data) =>
    `⚠️ Order *${data.orderId}* has been modified by *${data.shopName}*. Reason: ${data.reason || 'Shop adjustment'}. Please confirm the changes with us.`,

  order_preparing: (data) =>
    `🍳 Your order *${data.orderId}* is now being prepared by *${data.shopName}*. We'll let you know when it's ready!`,

  order_ready: (data) =>
    `📦 Your order *${data.orderId}* is READY! Please proceed with payment.\n\n` +
    `💳 Payment Details: ${data.paymentDetails || 'Contact admin for payment info.'}\n\n` +
    `${data.deliveryType === 'pickup' ? '📍 Come pick it up at the shop.' : '🚚 Your delivery is being arranged.'}`,

  payment_confirmed: (data) =>
    `✅ Payment confirmed for order *${data.orderId}*! Your order will be ${data.deliveryType === 'delivery' ? 'delivered to you shortly' : 'ready for pickup'}. Thank you! 🙏`,

  order_completed: (data) =>
    `🎉 Order *${data.orderId}* has been completed! We hope you enjoyed it.\n\nPlease rate your experience (1–5) by replying with your rating. Your feedback helps us improve! ⭐`,

  order_cancelled: (data) =>
    `🗑️ Order *${data.orderId}* has been cancelled as requested. If you'd like to place a new order, visit our website anytime.`,
};

const SHOP_TEMPLATES = {
  new_order: (data) => {
    const itemsList = data.items
      .map((i) => `• ${i.name} × ${i.qty} = ₦${i.subtotal.toLocaleString()}`)
      .join('\n');
    const total = data.items.reduce((s, i) => s + i.subtotal, 0);
    return (
      `🛒 *NEW ORDER — ${data.orderId}*\n\n` +
      `👤 Customer: ${data.customerName} (${data.phone})\n` +
      `📦 Delivery: ${data.deliveryType}${data.location ? ' → ' + data.location : ''}\n\n` +
      `*Items:*\n${itemsList}\n\n` +
      `*Total: ₦${total.toLocaleString()}*\n\n` +
      (data.notes ? `📝 Notes: ${data.notes}\n\n` : '') +
      `Reply: ACCEPT / REJECT / MODIFY`
    );
  },

  reminder: (data) =>
    `⏰ Reminder: Order *${data.orderId}* from ${data.customerName} is still awaiting your response. Please update the order status.`,
};

/**
 * Resolve a template with order data.
 * @param {string} type  - e.g. 'order_received', 'new_order'
 * @param {'customer'|'shop'} audience
 * @param {object} data  - order + extra fields
 * @returns {string} formatted message
 */
function resolveTemplate(type, audience, data) {
  const map = audience === 'shop' ? SHOP_TEMPLATES : CUSTOMER_TEMPLATES;
  const fn = map[type];
  if (!fn) return `[No template found: ${audience}/${type}]`;
  return fn(data);
}

module.exports = { CUSTOMER_TEMPLATES, SHOP_TEMPLATES, resolveTemplate };
