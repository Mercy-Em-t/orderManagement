const express = require('express');
const router = express.Router();
const { statusLog, orders } = require('../db/store');

// GET /logs  — All activity logs (admin)
router.get('/', (req, res) => {
  const { orderId } = req.query;
  let result = [...statusLog];
  if (orderId) result = result.filter((l) => l.orderId === orderId);
  return res.json({ total: result.length, logs: result });
});

// GET /logs/metrics  — Basic success metrics
router.get('/metrics', (req, res) => {
  const total = orders.length;
  const completed = orders.filter((o) => o.orderStatus === 'completed').length;
  const paid = orders.filter((o) => o.paymentStatus === 'paid').length;
  const cancelled = orders.filter((o) => o.orderStatus === 'cancelled').length;
  const rejected = orders.filter((o) => o.orderStatus === 'rejected').length;
  const withFeedback = orders.filter((o) => o.feedback).length;
  const avgRating =
    withFeedback > 0
      ? (orders.filter((o) => o.feedback).reduce((sum, o) => sum + o.feedback.rating, 0) / withFeedback).toFixed(2)
      : null;

  return res.json({
    totalOrders: total,
    completedOrders: completed,
    completionRate: total ? ((completed / total) * 100).toFixed(1) + '%' : '0%',
    paidOrders: paid,
    paymentCompletionRate: total ? ((paid / total) * 100).toFixed(1) + '%' : '0%',
    cancelledOrders: cancelled,
    rejectedOrders: rejected,
    averageCustomerRating: avgRating,
  });
});

module.exports = router;
