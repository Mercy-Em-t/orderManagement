/**
 * In-memory data store for V1.
 * All data is seeded fresh on server start.
 * Replace with a real database (PostgreSQL/SQLite) for production.
 */

const { v4: uuidv4 } = require('uuid');

// ────────────────────────────────────────────
// SHOPS & CATALOGUES (seed data)
// ────────────────────────────────────────────
const shops = [
  {
    id: 'SHOP-001',
    name: 'FreshBite Kitchen',
    contact: '+1-555-0101',
    category: 'Food',
    catalogue: [
      { id: 'P001', name: 'Jollof Rice', price: 1500, available: true },
      { id: 'P002', name: 'Grilled Chicken', price: 2000, available: true },
      { id: 'P003', name: 'Fried Plantains', price: 800, available: true },
    ],
  },
  {
    id: 'SHOP-002',
    name: 'QuickMart Groceries',
    contact: '+1-555-0202',
    category: 'Groceries',
    catalogue: [
      { id: 'P010', name: 'Rice (5kg)', price: 3500, available: true },
      { id: 'P011', name: 'Tomato Paste (can)', price: 500, available: true },
      { id: 'P012', name: 'Palm Oil (1L)', price: 1200, available: false },
    ],
  },
  {
    id: 'SHOP-003',
    name: 'StyleHub Apparel',
    contact: '+1-555-0303',
    category: 'Fashion',
    catalogue: [
      { id: 'P020', name: 'Cotton T-Shirt', price: 4500, available: true },
      { id: 'P021', name: 'Jogger Pants', price: 6500, available: true },
      { id: 'P022', name: 'Sneakers (size 42)', price: 18000, available: true },
    ],
  },
];

// ────────────────────────────────────────────
// ORDERS
// ────────────────────────────────────────────
const orders = [];

// ────────────────────────────────────────────
// CUSTOMERS (auto-registered on first order)
// ────────────────────────────────────────────
const customers = [];

// ────────────────────────────────────────────
// STATUS LOG
// ────────────────────────────────────────────
const statusLog = [];

// ────────────────────────────────────────────
// HELPERS
// ────────────────────────────────────────────
function generateOrderId() {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `ORD-${random}`;
}

function addStatusLog(orderId, status, actor = 'system', notes = '') {
  statusLog.push({
    id: uuidv4(),
    orderId,
    status,
    actor,
    notes,
    timestamp: new Date().toISOString(),
  });
}

function upsertCustomer(name, phone) {
  let customer = customers.find((c) => c.phone === phone);
  if (!customer) {
    customer = { id: uuidv4(), name, phone, createdAt: new Date().toISOString() };
    customers.push(customer);
  }
  return customer;
}

module.exports = {
  shops,
  orders,
  customers,
  statusLog,
  generateOrderId,
  addStatusLog,
  upsertCustomer,
};
