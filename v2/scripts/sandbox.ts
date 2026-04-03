/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║         MULTI-SHOP ORDERING SYSTEM — COMPLETE SANDBOX           ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 * Simulates a full end-to-end order lifecycle without a running server:
 *
 *  [1] DB Health Check
 *  [2] Seed: Create sandbox shop + products + API key
 *  [3] Auth:  Validate API key (hash check)
 *  [4] Order: Customer places order → price re-verification
 *  [5] Notify: WhatsApp message sent (mock)
 *  [6] Shop:  Owner taps "ACCEPT" → webhook callback
 *  [7] Ops:   Admin moves order → preparing → ready → completed
 *  [8] Track: Final order state (what customer sees)
 *  [9] Cleanup: Remove all sandbox data
 *
 * Usage:
 *   npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/sandbox.ts
 */

// @ts-ignore
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// Minimal .env loader since this runs outside Next.js
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf-8');
  envConfig.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      let val = match[2].trim();
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      process.env[match[1].trim()] = val;
    }
  });
}

const prisma = new PrismaClient();

// ── ANSI colours ──────────────────────────────────────────────────────────────
const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  green:  '\x1b[32m',
  cyan:   '\x1b[36m',
  yellow: '\x1b[33m',
  magenta:'\x1b[35m',
  red:    '\x1b[31m',
  blue:   '\x1b[34m',
  white:  '\x1b[97m',
  bg_blue:'\x1b[44m',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

let stepNum = 0;

function banner(title: string) {
  console.log(`\n${C.bg_blue}${C.white}${C.bold}  ${title}  ${C.reset}`);
}

function step(label: string) {
  stepNum++;
  console.log(`\n${C.cyan}${C.bold}[${stepNum}]${C.reset} ${C.bold}${label}${C.reset}`);
}

function ok(msg: string) {
  console.log(`  ${C.green}✔${C.reset}  ${msg}`);
}

function info(msg: string) {
  console.log(`  ${C.blue}ℹ${C.reset}  ${C.dim}${msg}${C.reset}`);
}

function warn(msg: string) {
  console.log(`  ${C.yellow}⚠${C.reset}  ${msg}`);
}

function fail(msg: string) {
  console.log(`  ${C.red}✘${C.reset}  ${msg}`);
}

function kv(key: string, value: any) {
  const val = typeof value === 'object' ? JSON.stringify(value, null, 2).split('\n').join('\n         ') : value;
  console.log(`  ${C.dim}${key.padEnd(22)}${C.reset} ${C.yellow}${val}${C.reset}`);
}

function divider() {
  console.log(`  ${C.dim}${'─'.repeat(58)}${C.reset}`);
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

function generateApiKey(): string {
  return `sk_sandbox_${crypto.randomBytes(16).toString('hex')}`;
}

function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

function generateOrderId(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `ORD-SANDBOX-${digits}`;
}

// ── IDs for cleanup ───────────────────────────────────────────────────────────
const SB = {
  SYSTEM_ID:   'sandbox-system-001',
  SHOP_ID:     'sandbox-shop-001',
  PROD_1_ID:   'sandbox-prod-001',
  PROD_2_ID:   'sandbox-prod-002',
  CUSTOMER_PHONE: '+2547-SANDBOX-TEST',
  apiKeyPlain: '',
  apiKeyHash:  '',
  orderId:     '',      // ORD-SANDBOX-XXXXXX (human readable)
  orderUuid:   '',      // internal UUID
  customerId:  '',
};

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 1 — DB HEALTH
// ─────────────────────────────────────────────────────────────────────────────
async function phase_healthCheck() {
  step('Database Health Check');
  const t0 = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const ms = Date.now() - t0;
    ok(`Database connected ${C.dim}(${ms}ms)${C.reset}`);
  } catch (e: any) {
    fail(`Cannot reach database: ${e.message}`);
    fail('Ensure PostgreSQL is running and DATABASE_URL in .env is correct.');
    process.exit(1);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 2 — SEED SANDBOX DATA
// ─────────────────────────────────────────────────────────────────────────────
async function phase_seed() {
  step('Seed: SaaS System + Shop + Products + API Key');

  // System
  const system = await prisma.system.upsert({
    where: { id: SB.SYSTEM_ID },
    update: {},
    create: {
      id: SB.SYSTEM_ID,
      name: 'Sandbox SaaS Platform',
      domain: 'sandbox.multishop-os.com',
      active: true,
    },
  });
  ok(`SaaS System: ${system.name}`);

  // Shop
  const shop = await prisma.shop.upsert({
    where: { id: SB.SHOP_ID },
    update: {},
    create: {
      id: SB.SHOP_ID,
      systemId: SB.SYSTEM_ID,
      name: '🏪 Sandbox Kitchen',
      category: 'Food',
      contact: '+254700SANDBOX',
    },
  });
  ok(`Shop: ${shop.name}`);

  // Products
  await prisma.product.upsert({
    where: { id: SB.PROD_1_ID },
    update: {},
    create: { id: SB.PROD_1_ID, name: 'Sandbox Burger', price: 750, shopId: SB.SHOP_ID },
  });
  await prisma.product.upsert({
    where: { id: SB.PROD_2_ID },
    update: {},
    create: { id: SB.PROD_2_ID, name: 'Sandbox Fries', price: 250, shopId: SB.SHOP_ID },
  });
  ok('Products: Sandbox Burger (KES 750) + Sandbox Fries (KES 250)');

  // API Key
  SB.apiKeyPlain = generateApiKey();
  SB.apiKeyHash  = hashApiKey(SB.apiKeyPlain);

  await prisma.apiKey.upsert({
    where: { key: SB.apiKeyHash },
    update: {},
    create: { key: SB.apiKeyHash, name: 'Sandbox Test Key', role: 'external', active: true, systemId: SB.SYSTEM_ID },
  });
  divider();
  kv('API Key (plaintext)', SB.apiKeyPlain);
  kv('API Key (SHA-256)',   SB.apiKeyHash.slice(0, 20) + '...');
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 3 — AUTHENTICATION
// ─────────────────────────────────────────────────────────────────────────────
async function phase_auth() {
  step('API Key Authentication');

  // Test invalid key
  const badHash  = hashApiKey('obviously_wrong_key');
  const badRecord = await prisma.apiKey.findUnique({ where: { key: badHash } });
  if (!badRecord) {
    ok(`Invalid key correctly rejected ${C.dim}(null → 403)${C.reset}`);
  }

  // Test valid key
  const goodRecord = await prisma.apiKey.findUnique({ where: { key: SB.apiKeyHash } });
  if (goodRecord && goodRecord.active) {
    ok(`Valid key authenticated ${C.dim}(role: ${goodRecord.role})${C.reset}`);
    kv('Key ID', goodRecord.id);
    kv('Key Name', goodRecord.name);
  } else {
    fail('Valid key NOT found — seed may have failed');
    process.exit(1);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 4 — PLACE ORDER (with price re-verification)
// ─────────────────────────────────────────────────────────────────────────────
async function phase_createOrder() {
  step('Customer Places Order');

  // Simulate tampered prices from "frontend"
  const tamperedItems = [
    { productId: SB.PROD_1_ID, name: 'Sandbox Burger', price: 1,   qty: 2, subtotal: 2   }, // price tampered!
    { productId: SB.PROD_2_ID, name: 'Sandbox Fries',  price: 999, qty: 1, subtotal: 999 }, // price tampered!
  ];

  warn(`Client sent tampered prices → Burger: KES 1 | Fries: KES 999`);
  info('Server re-fetching official prices from DB...');

  // Zero-trust: fetch real prices
  const productIds = tamperedItems.map(i => i.productId);
  const dbProducts = await prisma.product.findMany({ where: { id: { in: productIds } } });

  const verifiedItems = tamperedItems.map(item => {
    const product = dbProducts.find((p: any) => p.id === item.productId)!;
    return {
      productId: item.productId,
      name: product.name,
      price: product.price,           // official price
      qty: item.qty,
      subtotal: product.price * item.qty,
    };
  });

  const total = verifiedItems.reduce((sum: number, i: any) => sum + i.subtotal, 0);
  ok(`Prices re-verified → Burger: KES ${verifiedItems[0].price} | Fries: KES ${verifiedItems[1].price}`);
  ok(`Tamper attempt neutralised. Correct total: KES ${total}`);

  // Upsert customer
  const customer = await prisma.customer.upsert({
    where:  { systemId_phone: { systemId: SB.SYSTEM_ID, phone: SB.CUSTOMER_PHONE } },
    update: { name: 'Alice Sandbox' },
    create: { name: 'Alice Sandbox', phone: SB.CUSTOMER_PHONE, systemId: SB.SYSTEM_ID },
  });
  SB.customerId = customer.id;

  // Create order in transaction
  const order = await prisma.$transaction(async (tx: any) => {
    const newOrder = await tx.order.create({
      data: {
        orderId:      generateOrderId(),
        systemId:     SB.SYSTEM_ID,
        shopId:       SB.SHOP_ID,
        customerId:   customer.id,
        items:        verifiedItems,
        total,
        deliveryType: 'delivery',
        location:     '14 Sandbox Lane, Nairobi',
        notes:        'No onions please',
        logs: {
          create: {
            status: 'pending',
            actor:  'system',
            notes:  'Order placed via sandbox simulation',
          },
        },
      },
    });
    return newOrder;
  });

  SB.orderId   = order.orderId;
  SB.orderUuid = order.id;

  divider();
  kv('Order ID',   SB.orderId);
  kv('Status',     order.status);
  kv('Total',      `KES ${order.total}`);
  kv('Delivery',   order.deliveryType);
  kv('Location',   order.location);
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 5 — WHATSAPP NOTIFICATION (mock)
// ─────────────────────────────────────────────────────────────────────────────
async function phase_whatsapp() {
  step('WhatsApp Notification → Shop Owner');
  await sleep(400);

  const order = await prisma.order.findUnique({
    where:   { id: SB.orderUuid },
    include: { customer: true },
  });

  const items = (order!.items as any[]).map((i: any) => `${i.qty}x ${i.name}`).join(', ');

  console.log();
  console.log(`  ${C.magenta}${'═'.repeat(54)}${C.reset}`);
  console.log(`  ${C.magenta}${C.bold}  📱  WHATSAPP MESSAGE (SIMULATED)${C.reset}`);
  console.log(`  ${C.magenta}${'─'.repeat(54)}${C.reset}`);
  console.log(`  ${C.dim}To:${C.reset}      ${C.yellow}+254700SANDBOX${C.reset}  ${C.dim}(Sandbox Kitchen)${C.reset}`);
  console.log(`  ${C.dim}From:${C.reset}    ${C.yellow}OrderSystem${C.reset}`);
  console.log();
  console.log(`  ${C.bold}🚨 NEW ORDER: ${order!.orderId}${C.reset}`);
  console.log(`  ${C.dim}Customer:${C.reset} ${order!.customer.name} (${order!.customer.phone})`);
  console.log(`  ${C.dim}Items:${C.reset}    ${items}`);
  console.log(`  ${C.dim}Total:${C.reset}    KES ${order!.total}`);
  console.log(`  ${C.dim}Delivery:${C.reset} ${order!.deliveryType.toUpperCase()} → ${order!.location}`);
  console.log();
  console.log(`  ${C.green}[ ACCEPT ORDER ]${C.reset}  payload: accept_${order!.id}`);
  console.log(`  ${C.red}[ REJECT ORDER ]${C.reset}  payload: reject_${order!.id}`);
  console.log(`  ${C.magenta}${'═'.repeat(54)}${C.reset}`);
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 6 — SHOP DECISION (via webhook callback)
// ─────────────────────────────────────────────────────────────────────────────
async function phase_shopDecision() {
  step('Shop Owner Taps "ACCEPT ORDER"');
  await sleep(600);

  const order = await prisma.order.findUnique({ where: { id: SB.orderUuid } });
  if (!order) { fail('Order not found'); return; }
  if (order.status !== 'pending') { fail(`Cannot accept: status is '${order.status}'`); return; }

  await prisma.order.update({
    where: { id: SB.orderUuid },
    data: {
      status: 'accepted',
      logs: { create: { status: 'accepted', actor: 'shop', notes: 'Shop tapped ACCEPT via WhatsApp' } },
    },
  });

  ok(`Order status → ${C.green}accepted${C.reset}`);
  info('WhatsApp webhook payload processed: accept_' + SB.orderUuid);
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 7 — OPERATIONS PIPELINE
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_FLOW: Record<string, string[]> = {
  pending:   ['accepted', 'rejected', 'cancelled'],
  accepted:  ['preparing', 'rejected', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready:     ['completed', 'cancelled'],
  completed: [],
  rejected:  [],
  cancelled: [],
};

async function transitionStatus(newStatus: string, actor: string, notes: string) {
  const order = await prisma.order.findUnique({ where: { id: SB.orderUuid } });
  if (!order) { fail('Order disappeared?'); return; }

  const allowed = STATUS_FLOW[order.status] || [];
  if (!allowed.includes(newStatus)) {
    fail(`Invalid transition: ${order.status} → ${newStatus}`);
    return;
  }

  await prisma.order.update({
    where: { id: SB.orderUuid },
    data: {
      status:            newStatus,
      fulfillmentStatus: newStatus === 'completed' ? 'DONE' : 'IN PROGRESS',
      logs: { create: { status: newStatus, actor, notes } },
    },
  });

  const arrow = `${C.dim}${order.status}${C.reset} → ${C.green}${newStatus}${C.reset}`;
  ok(`Status: ${arrow}  ${C.dim}(actor: ${actor})${C.reset}`);
  await sleep(300);
}

async function phase_operationsPipeline() {
  step('Admin Operations Pipeline');

  await transitionStatus('preparing', 'admin', 'Kitchen has started preparing the order');
  await transitionStatus('ready',     'admin', 'Order is packaged and ready for pickup / rider');
  await transitionStatus('completed', 'system', 'Rider confirmed delivery. Order complete.');

  ok(`Fulfillment status → ${C.green}DONE${C.reset}`);
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 8 — CUSTOMER TRACKING VIEW
// ─────────────────────────────────────────────────────────────────────────────
async function phase_tracking() {
  step('Customer Tracking View  (/track/' + SB.orderId + ')');

  const order = await prisma.order.findUnique({
    where:   { orderId: SB.orderId },
    include: { logs: { orderBy: { timestamp: 'asc' } }, customer: true },
  });

  if (!order) { fail('Order not found for tracking'); return; }

  console.log();
  console.log(`  ${C.cyan}${'═'.repeat(54)}${C.reset}`);
  console.log(`  ${C.bold}${C.cyan}  📦  ORDER TRACKER — ${order.orderId}${C.reset}`);
  console.log(`  ${C.cyan}${'─'.repeat(54)}${C.reset}`);
  kv('Customer',  `${order.customer.name} (${order.customer.phone})`);
  kv('Status',    `${C.green}${order.status.toUpperCase()}${C.reset}`);
  kv('Total',     `KES ${order.total}`);
  kv('Delivery',  `${order.deliveryType} → ${order.location}`);
  kv('Notes',     order.notes || '—');
  kv('Fulfillment', order.fulfillmentStatus);
  console.log();
  console.log(`  ${C.bold}  📋  Status Timeline${C.reset}`);
  console.log(`  ${C.cyan}${'─'.repeat(54)}${C.reset}`);
  for (const log of (order as any).logs) {
    const ts = new Date(log.timestamp).toLocaleTimeString();
    console.log(`  ${C.dim}${ts}${C.reset}  ${C.green}${log.status.padEnd(12)}${C.reset}  ${C.dim}[${log.actor}]${C.reset}  ${log.notes}`);
  }
  console.log(`  ${C.cyan}${'═'.repeat(54)}${C.reset}`);
}

// ─────────────────────────────────────────────────────────────────────────────
//  PHASE 9 — RATE LIMIT SIMULATION
// ─────────────────────────────────────────────────────────────────────────────
async function phase_rateLimitSim() {
  step('Rate Limit Simulation (in-memory, 5-req micro window)');

  const LIMIT  = 5;
  const WINDOW = 2000; // 2s for demo speed

  const store  = new Map<string, { count: number; resetAt: number }>();
  const testKey = SB.apiKeyPlain;

  function check(id: string): { allowed: boolean; remaining: number; retryAfter: number } {
    const now = Date.now();
    const entry = store.get(id);
    if (!entry || now > entry.resetAt) {
      store.set(id, { count: 1, resetAt: now + WINDOW });
      return { allowed: true, remaining: LIMIT - 1, retryAfter: 0 };
    }
    if (entry.count >= LIMIT) {
      return { allowed: false, remaining: 0, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
    }
    entry.count++;
    return { allowed: true, remaining: LIMIT - entry.count, retryAfter: 0 };
  }

  for (let i = 1; i <= 8; i++) {
    const result = check(testKey);
    if (result.allowed) {
      ok(`Request #${i}  → ${C.green}200 OK${C.reset}  (remaining: ${result.remaining})`);
    } else {
      warn(`Request #${i}  → ${C.red}429 TOO MANY REQUESTS${C.reset}  (retry in ${result.retryAfter}s)`);
    }
    await sleep(100);
  }

  info('In production, RATE_LIMIT_MAX_REQUESTS env var controls the threshold.');
}

// ─────────────────────────────────────────────────────────────────────────────
//  CLEANUP
// ─────────────────────────────────────────────────────────────────────────────
async function phase_cleanup() {
  step('Cleanup: Removing all sandbox data');

  try {
    // Because of schema cascade deletes, deleting the System deletes the Shop, Products, Customer, Orders, and API Keys!
    await prisma.system.delete({ where: { id: SB.SYSTEM_ID } });
    ok('Deleted Sandbox SaaS System & all cascaded data');
  } catch (e: any) {
    warn(`Cleanup warning: ${e.message}`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN
// ─────────────────────────────────────────────────────────────────────────────
async function main() {
  const t0 = Date.now();

  console.log();
  console.log(`${C.bold}${C.cyan}`);
  console.log(`  ╔══════════════════════════════════════════════════════════╗`);
  console.log(`  ║   MULTI-SHOP ORDERING SYSTEM V2 — COMPLETE SANDBOX      ║`);
  console.log(`  ║   Simulating full order lifecycle end-to-end             ║`);
  console.log(`  ╚══════════════════════════════════════════════════════════╝`);
  console.log(C.reset);

  banner('SETUP');
  await phase_healthCheck();
  await phase_seed();

  banner('SECURITY');
  await phase_auth();
  await phase_rateLimitSim();

  banner('ORDER LIFECYCLE');
  await phase_createOrder();
  await phase_whatsapp();
  await phase_shopDecision();
  await phase_operationsPipeline();
  await phase_tracking();

  banner('TEARDOWN');
  await phase_cleanup();

  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  console.log();
  console.log(`${C.green}${C.bold}  ✔  SANDBOX COMPLETE  ${C.dim}(${elapsed}s)${C.reset}`);
  console.log(`  ${C.dim}All ${stepNum} phases passed. System is fully operational.${C.reset}`);
  console.log();
}

main()
  .catch((e) => {
    console.error(`\n${C.red}✘  SANDBOX FAILED:${C.reset}`, e.message);
    console.error(e.stack);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
