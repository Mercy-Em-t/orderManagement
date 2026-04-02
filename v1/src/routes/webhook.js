const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

const { orders, shops, addStatusLog, upsertCustomer, generateOrderId } = require('../db/store');
const { verifyEntries } = require('../verification/engine');

/**
 * Webhook / Secondary Entry Store
 * Holds secondary order submissions and their verification results.
 */
const webhookEntries = [];

/**
 * POST /api/webhook/order
 * Receives a secondary order entry (from website checkout webhook or external system).
 * Compares with primary entry and records verification result.
 */
router.post('/order', (req, res) => {
  const { customerName, phone, shopId, items, deliveryType, location, notes, primaryOrderId } = req.body;

  // Basic validation
  if (!customerName || !phone || !shopId || !items || !Array.isArray(items)) {
    return res.status(400).json({ error: 'Missing required fields: customerName, phone, shopId, items[]' });
  }

  // Validate shop
  const shop = shops.find((s) => s.id === shopId);
  if (!shop) return res.status(404).json({ error: `Shop ${shopId} not found` });

  // Build secondary entry record
  const entry = {
    id: uuidv4(),
    source: 'webhook',
    primaryOrderId: primaryOrderId || null,
    customerName,
    phone,
    shopId,
    shopName: shop.name,
    items,
    deliveryType: deliveryType || 'pickup',
    location: location || null,
    notes: notes || '',
    receivedAt: new Date().toISOString(),
    verificationResult: null,
  };

  // If a primaryOrderId was provided, verify immediately
  if (primaryOrderId) {
    const primary = orders.find((o) => o.orderId === primaryOrderId);
    if (primary) {
      const verification = verifyEntries(primary, entry);
      entry.verificationResult = verification;

      // Attach verification result to primary order
      primary.verification = {
        secondaryEntryId: entry.id,
        ...verification,
      };
      primary.updatedAt = new Date().toISOString();

      addStatusLog(
        primary.orderId,
        `verification:${verification.result}`,
        'webhook',
        verification.mismatches.length > 0
          ? `Mismatched fields: ${verification.mismatches.join(', ')}`
          : 'All fields matched'
      );
    } else {
      entry.verificationResult = {
        result: 'NO_PRIMARY_FOUND',
        mismatches: [],
        checkedAt: new Date().toISOString(),
      };
    }
  }

  webhookEntries.push(entry);

  return res.status(201).json({
    message: 'Webhook entry received',
    entryId: entry.id,
    verificationResult: entry.verificationResult,
  });
});

/**
 * POST /api/webhook/verify/:orderId
 * Manually trigger or re-run verification between primary and a webhook entry.
 */
router.post('/verify/:orderId', (req, res) => {
  const primary = orders.find((o) => o.orderId === req.params.orderId);
  if (!primary) return res.status(404).json({ error: `Order ${req.params.orderId} not found` });

  const { secondaryEntryId } = req.body;
  const secondary = secondaryEntryId
    ? webhookEntries.find((e) => e.id === secondaryEntryId)
    : webhookEntries.find((e) => e.primaryOrderId === req.params.orderId);

  if (!secondary) {
    return res.status(404).json({ error: 'No secondary webhook entry found to compare against' });
  }

  const verification = verifyEntries(primary, secondary);
  secondary.verificationResult = verification;
  primary.verification = { secondaryEntryId: secondary.id, ...verification };
  primary.updatedAt = new Date().toISOString();

  addStatusLog(
    primary.orderId,
    `verification:${verification.result}`,
    'system',
    verification.mismatches.length > 0
      ? `Re-verified. Mismatched: ${verification.mismatches.join(', ')}`
      : 'Re-verified. All fields matched'
  );

  return res.json({ orderId: primary.orderId, verification });
});

/**
 * GET /api/webhook/entries
 * List all secondary entries (admin).
 */
router.get('/entries', (req, res) => {
  return res.json({ total: webhookEntries.length, entries: webhookEntries });
});

/**
 * GET /api/webhook/mismatches
 * List all orders with MISMATCH or PARTIAL verification status.
 */
router.get('/mismatches', (req, res) => {
  const flagged = orders.filter(
    (o) => o.verification && (o.verification.result === 'MISMATCH' || o.verification.result === 'PARTIAL')
  );
  return res.json({ total: flagged.length, orders: flagged });
});

module.exports = { router, webhookEntries };
