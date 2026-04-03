
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function simulateCustomerCheckout() {
  console.log("\n🔍 [SYSTEM INIT] Fetching valid keys and IDs from your live database...");

  // 1. Get the first active System and its API Key
  const system = await prisma.system.findFirst({ where: { active: true } });
  if (!system) throw new Error("No active System found in the DB. Run 'npm run seed'.");
  
  // Note: Since API keys are hashed in the DB, we can't easily retrieve the plaintext key for the fetch call
  // BUT for the sake of this simulation working seamlessly without modifying DB tables, 
  // we can use a direct local bypass or we must generate a temporary Key, hash it, and inject it.

  console.log(`✅ System connected: ${system.name}`);

  // Let's generate a temporary API internal secret and inject it into the DB just for this demo
  const { createHash, randomBytes } = await import('crypto');
  const tempPlaintextKey = `sk_sim_${randomBytes(8).toString('hex')}`;
  const hashedKey = createHash('sha256').update(tempPlaintextKey).digest('hex');

  const apiKeyDoc = await prisma.apiKey.create({
    data: {
      key: hashedKey,
      name: "Temporary Simulation Key",
      systemId: system.id,
      role: 'external'
    }
  });

  // 2. Get a valid Shop
  const shop = await prisma.shop.findFirst({ where: { systemId: system.id } });
  if (!shop) throw new Error("No shops found in this system.");

  // 3. Get valid Products
  const products = await prisma.product.findMany({ where: { shopId: shop.id }, take: 2 });
  if (products.length === 0) throw new Error("No products found in the shop.");

  console.log(`✅ Connected to Shop: ${shop.name} with ${products.length} products.`);

  console.log("\n-------------------------------------------------------------");
  console.log("🛍️  [CLIENT E-COMMERCE VIEW]");
  console.log("Customer clicked 'Checkout' on an external React storefront.");
  console.log("Sending checkout payload across the internet to the SaaS Engine...");
  console.log("-------------------------------------------------------------\n");

  const checkoutPayload = {
    customerName: "Jane Miller",
    phone: "+254711223344",
    shopId: shop.id,
    deliveryType: "delivery",
    location: "Westlands, Nairobi",
    notes: "Please add extra napkins",
    items: products.map(p => ({ productId: p.id, qty: 1 }))
  };

  try {
    const response = await fetch("http://localhost:3000/api/external/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": tempPlaintextKey
      },
      body: JSON.stringify(checkoutPayload)
    });

    const responseData = await response.json();

    if (response.ok) {
        console.log("🟢 [API RESPONSE] - 201 SUCCESS");
        console.log("The Master SaaS Engine received the order and sent back this response:");
        console.log(JSON.stringify(responseData, null, 2));
        console.log("\n🎯 Action: The external frontend will now redirect the user to:");
        console.log(`👉 ${responseData.trackingUrl}`);
    } else {
        console.log("🔴 [API RESPONSE] - HTTP " + response.status + " FAILED");
        console.error(responseData);
    }

  } catch (err: any) {
    console.error("Network connection failed. Ensure the Next.js server is running on port 3000.");
  } finally {
    // Cleanup temporary key
    await prisma.apiKey.delete({ where: { id: apiKeyDoc.id } });
    await prisma.$disconnect();
  }
}

simulateCustomerCheckout();
