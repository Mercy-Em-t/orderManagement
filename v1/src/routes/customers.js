const express = require('express');
const router = express.Router();
const { customers, orders, statusLog } = require('../db/store');

// GET /customers/:phone  — Look up customer + their orders
router.get('/:phone', (req, res) => {
  const customer = customers.find((c) => c.phone === req.params.phone);
  if (!customer) return res.status(404).json({ error: `No customer found with phone ${req.params.phone}` });

  const customerOrders = orders.filter((o) => o.phone === req.params.phone);
  return res.json({ customer, orders: customerOrders });
});

// GET /customers  — List all customers (admin)
router.get('/', (req, res) => {
  return res.json({ total: customers.length, customers });
});

module.exports = router;
