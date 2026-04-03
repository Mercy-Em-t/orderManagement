/**
 * WhatsApp Service (Mock for V2)
 *
 * In a real-world scenario, this module would use the Twilio SDK (`twilio`) or
 * Meta's Cloud API SDK to send interactive template messages.
 */

export async function sendInteractiveShopMessage(order: any, shopContact: string | null) {
  if (!shopContact) {
    console.warn(`[WhatsApp Mock] Cannot send message to Shop ${order.shopId}: No contact number provided.`);
    return;
  }

  // Simulate a delay for external API call
  await new Promise((resolve) => setTimeout(resolve, 500));

  const itemsList = order.items.map((item: any) => `${item.qty}x ${item.name}`).join(', ');

  console.log(`\n======================================================`);
  console.log(`💬  WHATSAPP MESSAGE SENT (MOCK)  💬`);
  console.log(`To: ${shopContact}`);
  console.log(`------------------------------------------------------`);
  console.log(`🚨 NEW ORDER ALERT: ${order.orderId}`);
  console.log(`Customer: ${order.customer.name} (${order.customer.phone})`);
  console.log(`Total: ₦${order.total.toLocaleString()}`);
  console.log(`Items: ${itemsList}`);
  console.log(`Delivery: ${order.deliveryType.toUpperCase()}`);
  console.log(`\nInteractive Buttons:`);
  console.log(`  [ACCEPT ORDER] -> payload: accept_${order.id}`);
  console.log(`  [REJECT ORDER] -> payload: reject_${order.id}`);
  console.log(`======================================================\n`);
}

export async function sendCustomerWhatsAppUpdate(order: any, message: string) {
  if (!order.customer?.phone) return;

  await new Promise((resolve) => setTimeout(resolve, 300)); // Network simulation

  console.log(`\n======================================================`);
  console.log(`🤖  AGENT COMMUNICATION -> CUSTOMER  🤖`);
  console.log(`To: ${order.customer.phone} (${order.customer.name})`);
  console.log(`Order: ${order.orderId}`);
  console.log(`------------------------------------------------------`);
  console.log(`📝 "${message}"`);
  console.log(`Tracker: http://localhost:3000/track/${order.orderId}`);
  console.log(`======================================================\n`);
}
