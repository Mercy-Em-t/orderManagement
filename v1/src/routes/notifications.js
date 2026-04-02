const express = require('express');
const router = express.Router();
const { resolveTemplate } = require('../notifications/templates');
const { orders } = require('../db/store');

/**
 * GET /api/notifications/preview/:orderId/:type
 * Preview what a notification message would look like for a given order.
 * Audiences: customer | shop
 */
router.get('/preview/:orderId/:type', (req, res) => {
  const order = orders.find((o) => o.orderId === req.params.orderId);
  if (!order) return res.status(404).json({ error: `Order ${req.params.orderId} not found` });

  const audience = req.query.audience || 'customer';
  const data = {
    ...order,
    reason: req.query.reason || '',
    paymentDetails: req.query.paymentDetails || 'Contact admin for details.',
  };

  const message = resolveTemplate(req.params.type, audience, data);
  return res.json({ orderId: order.orderId, type: req.params.type, audience, message });
});

/**
 * GET /api/notifications/templates
 * List all available template names for both audiences.
 */
router.get('/templates', (req, res) => {
  const { CUSTOMER_TEMPLATES, SHOP_TEMPLATES } = require('../notifications/templates');
  return res.json({
    customer: Object.keys(CUSTOMER_TEMPLATES),
    shop: Object.keys(SHOP_TEMPLATES),
  });
});

module.exports = router;
