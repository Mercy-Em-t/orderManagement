/**
 * Prisma Seed Script — Production Bootstrap
 * ---------------------------------------------------------------------------
 * Run with: npx prisma db seed
 *
 * Creates:
 *   - Demo shops and products (upserted — safe to run multiple times)
 *   - 1 Admin API Key  (role: admin)
 *   - 1 External API Key (role: external)
 *
 * IMPORTANT: Copy the printed plaintext keys immediately.
 *            They are hashed before storage and cannot be recovered.
 */

// @ts-ignore
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

// ── Helpers ──────────────────────────────────────────────────────────────────

function generateApiKey(): string {
  return `sk_${crypto.randomBytes(24).toString('hex')}`;
}

function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

// ── Shop Data ────────────────────────────────────────────────────────────────

const SHOPS_DATA = [
  {
    id: 'shop-seed-001',
    name: 'FreshBite Kitchen',
    category: 'Food',
    contact: '+254700000101',
    products: [
      { id: 'prod-seed-001', name: 'Jollof Rice', price: 1500 },
      { id: 'prod-seed-002', name: 'Grilled Chicken', price: 2000 },
      { id: 'prod-seed-003', name: 'Fried Plantains', price: 800 },
    ],
  },
  {
    id: 'shop-seed-002',
    name: 'QuickMart Groceries',
    category: 'Groceries',
    contact: '+254700000202',
    products: [
      { id: 'prod-seed-004', name: 'Rice (5kg)', price: 3500 },
      { id: 'prod-seed-005', name: 'Tomato Paste (can)', price: 500 },
      { id: 'prod-seed-006', name: 'Palm Oil (1L)', price: 1200 },
    ],
  },
  {
    id: 'shop-seed-003',
    name: 'StyleHub Apparel',
    category: 'Fashion',
    contact: '+254700000303',
    products: [
      { id: 'prod-seed-007', name: 'Cotton T-Shirt', price: 4500 },
      { id: 'prod-seed-008', name: 'Jogger Pants', price: 6500 },
      { id: 'prod-seed-009', name: 'Sneakers (size 42)', price: 18000 },
    ],
  },
];

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🌱  Starting production seed...\n');

  // ── Systems & Tenants ───────────────────────────────────────────────────────
  const defaultSystem = await prisma.system.upsert({
    where: { domain: 'demo.multishop-os.com' },
    update: { name: 'Demo SaaS Instance' },
    create: {
      id: 'system-seed-001',
      name: 'Demo SaaS Instance',
      domain: 'demo.multishop-os.com',
      active: true,
    },
  });
  console.log(`✅  System: ${defaultSystem.name} generated.`);

  // ── Shops & Products ──────────────────────────────────────────────────────
  for (const shop of SHOPS_DATA) {
    const { products, ...shopData } = shop;

    const createdShop = await prisma.shop.upsert({
      where: { id: shopData.id },
      update: { name: shopData.name, category: shopData.category, contact: shopData.contact, systemId: defaultSystem.id },
      create: { ...shopData, systemId: defaultSystem.id },
    });

    for (const product of products) {
      await prisma.product.upsert({
        where: { id: product.id },
        update: { name: product.name, price: product.price },
        create: { ...product, shopId: createdShop.id },
      });
    }

    console.log(`✅  Shop: ${createdShop.name} (${products.length} products)`);
  }

  // ── API Keys ──────────────────────────────────────────────────────────────
  const adminPlain = generateApiKey();
  const externalPlain = generateApiKey();
  const adminHash = hashApiKey(adminPlain);
  const externalHash = hashApiKey(externalPlain);

  await prisma.apiKey.upsert({
    where: { key: adminHash },
    update: { systemId: defaultSystem.id },
    create: { key: adminHash, name: 'System Admin Key', role: 'admin', active: true, systemId: defaultSystem.id },
  });

  await prisma.apiKey.upsert({
    where: { key: externalHash },
    update: { systemId: defaultSystem.id },
    create: { key: externalHash, name: 'External Integration Key', role: 'external', active: true, systemId: defaultSystem.id },
  });

  console.log('\n════════════════════════════════════════════════════');
  console.log('🔑  GENERATED API KEYS — SAVE THESE NOW');
  console.log('════════════════════════════════════════════════════');
  console.log(`Admin Key (role: admin):\n  ${adminPlain}\n`);
  console.log(`External Key (role: external):\n  ${externalPlain}\n`);
  console.log('Keys are SHA-256 hashed in DB and cannot be recovered.');
  console.log('════════════════════════════════════════════════════\n');

  console.log('🎉  Seed complete.\n');
}

main()
  .catch((e) => {
    console.error('❌  Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
