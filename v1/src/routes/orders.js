const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

const {
  shops,
  orders,
  generateOrderId,
  addStatusLog,
  upsertCustomer,
} = require('../db/store');

// ──────────────────────────────────
// Allowed status transitions
// ──────────────────────────────────
const STATUS_FLOW = {
  pending:    ['accepted', 'rejected', 'cancelled'],
  accepted:   ['preparing', 'cancelled'],
  preparing:  ['ready'],
  ready:      ['completed'],
  rejected:   [],
  cancelled:  [],
  completed:  [],
};

// ──────────────────────────────────
// POST /orders  — Place a new order
// ──────────────────────────────────
router.post('/', (req, res) => {
  const { customerName, phone, shopId, items, deliveryType, location, notes } = req.body;

  // Required field validation
  if (!customerName || !phone || !shopId || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Missing required fields: customerName, phone, shopId, items[]' });
  }

  // Validate shop exists
  const shop = shops.find((s) => s.id === shopId);
  if (!shop) return res.status(404).json({ error: `Shop ${shopId} not found` });

  // Validate delivery type
  const allowedDelivery = ['pickup', 'delivery'];
  if (deliveryType && !allowedDelivery.includes(deliveryType)) {
    return res.status(400).json({ error: 'deliveryType must be "pickup" or "delivery"' });
  }

  // Duplicate order detection (same phone + same shop + same items in last 5 minutes)
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  const duplicate = orders.find(
    (o) =>
      o.phone === phone &&
      o.shopId === shopId &&
      new Date(o.createdAt).getTime() > fiveMinutesAgo &&
      JSON.stringify(o.items) === JSON.stringify(items)
  );
  if (duplicate) {
    return res.status(409).json({
      error: 'Duplicate order detected',
      message: 'An identical order was placed within the last 5 minutes.',
      existingOrderId: duplicate.orderId,
    });
  }

  // Upsert customer
  const customer = upsertCustomer(customerName, phone);

  // Build order
  const orderId = generateOrderId();
  const order = {
    id: uuidv4(),
    orderId,
    customerId: customer.id,
    customerName,
    phone,
    shopId,
    shopName: shop.name,
    items,
    deliveryType: deliveryType || 'pickup',
    location: location || null,
    orderStatus: 'pending',
    paymentStatus: 'unpaid',
    fulfillmentStatus: 'pending',
    notes: notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  orders.push(order);
  addStatusLog(orderId, 'pending', 'system', 'Order placed by customer');

  return res.status(201).json({
    message: 'Order placed successfully',
    orderId,
    order,
  });
});

// ──────────────────────────────────
// GET /orders  — List all orders (admin)
// ──────────────────────────────────
router.get('/', (req, res) => {
  const { status, shopId, phone, paymentStatus } = req.query;
  let result = [...orders];

  if (status)        result = result.filter((o) => o.orderStatus === status);
  if (shopId)        result = result.filter((o) => o.shopId === shopId);
  if (phone)         result = result.filter((o) => o.phone === phone);
  if (paymentStatus) result = result.filter((o) => o.paymentStatus === paymentStatus);

  return res.json({ total: result.length, orders: result });
});

// ──────────────────────────────────
// GET /orders/:id  — Get single order
// ──────────────────────────────────
router.get('/:id', (req, res) => {
  const order = orders.find((o) => o.orderId === req.params.id);
  if (!order) return res.status(404).json({ error: `Order ${req.params.id} not found` });
  return res.json(order);
});

// ──────────────────────────────────
// PATCH /orders/:id/shop-decision  — Shop accepts / rejects / modifies
// ──────────────────────────────────
router.patch('/:id/shop-decision', (req, res) => {
  const order = orders.find((o) => o.orderId === req.params.id);
  if (!order) return res.status(404).json({ error: `Order ${req.params.id} not found` });

  if (order.orderStatus !== 'pending') {
    return res.status(400).json({ error: 'Shop decision can only be made on pending orders' });
  }

  const { decision, modifiedItems, reason } = req.body;
  const allowed = ['accepted', 'rejected', 'modified'];
  if (!decision || !allowed.includes(decision)) {
    return res.status(400).json({ error: 'decision must be: accepted | rejected | modified' });
  }

  if (decision === 'modified') {
    if (!modifiedItems || !Array.isArray(modifiedItems) || modifiedItems.length === 0) {
      return res.status(400).json({ error: 'modifiedItems array is required for a modified decision' });
    }
    order.items = modifiedItems;
    order.orderStatus = 'accepted'; // modified = accepted with changes
    addStatusLog(order.orderId, 'accepted', 'shop', `Order modified: ${reason || ''}`);
  } else {
    order.orderStatus = decision;
    addStatusLog(order.orderId, decision, 'shop', reason || '');
  }

  order.updatedAt = new Date().toISOString();
  return res.json({ message: `Order ${decision}`, order });
});

// ──────────────────────────────────
// PATCH /orders/:id/status  — Admin updates status
// ──────────────────────────────────
router.patch('/:id/status', (req, res) => {
  const order = orders.find((o) => o.orderId === req.params.id);
  if (!order) return res.status(404).json({ error: `Order ${req.params.id} not found` });

  const { status, actor, notes } = req.body;
  if (!status) return res.status(400).json({ error: 'status is required' });

  const allowed = STATUS_FLOW[order.orderStatus];
  if (!allowed || !allowed.includes(status)) {
    return res.status(400).json({
      error: `Cannot transition from "${order.orderStatus}" to "${status}"`,
      allowedTransitions: allowed,
    });
  }

  order.orderStatus = status;
  order.updatedAt = new Date().toISOString();

  // Auto-update fulfillment on completion
  if (status === 'completed') order.fulfillmentStatus = 'fulfilled';
  if (status === 'cancelled') order.fulfillmentStatus = 'cancelled';

  addStatusLog(order.orderId, status, actor || 'admin', notes || '');
  return res.json({ message: `Order status updated to "${status}"`, order });
});

// ──────────────────────────────────
// PATCH /orders/:id/payment  — Update payment status
// ──────────────────────────────────
router.patch('/:id/payment', (req, res) => {
  const order = orders.find((o) => o.orderId === req.params.id);
  if (!order) return res.status(404).json({ error: `Order ${req.params.id} not found` });

  const { paymentStatus } = req.body;
  const allowed = ['unpaid', 'paid', 'failed', 'refunded'];
  if (!paymentStatus || !allowed.includes(paymentStatus)) {
    return res.status(400).json({ error: `paymentStatus must be one of: ${allowed.join(', ')}` });
  }

  order.paymentStatus = paymentStatus;
  order.updatedAt = new Date().toISOString();
  addStatusLog(order.orderId, `payment:${paymentStatus}`, 'system', '');
  return res.json({ message: `Payment status updated to "${paymentStatus}"`, order });
});

// ──────────────────────────────────
// POST /orders/:id/feedback  — Customer submits feedback
// ──────────────────────────────────
router.post('/:id/feedback', (req, res) => {
  const order = orders.find((o) => o.orderId === req.params.id);
  if (!order) return res.status(404).json({ error: `Order ${req.params.id} not found` });

  if (order.orderStatus !== 'completed') {
    return res.status(400).json({ error: 'Feedback can only be submitted for completed orders' });
  }

  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'rating must be between 1 and 5' });
  }

  order.feedback = { rating, comment: comment || '', submittedAt: new Date().toISOString() };
  order.updatedAt = new Date().toISOString();
  return res.json({ message: 'Feedback submitted', feedback: order.feedback });
});

module.exports = router;
