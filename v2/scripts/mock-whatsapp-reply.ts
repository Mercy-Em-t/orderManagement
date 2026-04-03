/**
 * Script to simulate a shop owner tapping an interactive button in WhatsApp.
 * Run this from the CLI after creating an order.
 *
 * Usage: npx ts-node scripts/mock-whatsapp-reply.ts <ORDER_ID> <accept|reject>
 */

const orderId = process.argv[2];
const decision = process.argv[3] || 'accept';

if (!orderId) {
  console.error('❌ Missing target Order ID');
  console.log('Usage: npx ts-node scripts/mock-whatsapp-reply.ts <internal_order_uuid> [accept|reject]');
  process.exit(1);
}

const payload = `${decision}_${orderId}`;

fetch('http://localhost:3000/api/webhooks/whatsapp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ Body: payload })
})
  .then(res => res.text())
  .then(data => {
    console.log(`✅ Simulation Complete! Webhook Response:`);
    console.log(data);
  })
  .catch(err => {
    console.error(`❌ Webhook Error:`, err.message);
  });
