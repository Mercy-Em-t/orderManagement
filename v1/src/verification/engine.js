/**
 * Verification Engine
 * Compares a primary order entry vs a secondary webhook/API entry.
 * Determines MATCH / MISMATCH / PARTIAL and logs findings.
 */

// Fields to compare
const COMPARISON_FIELDS = [
  'customerName',
  'phone',
  'shopId',
  'deliveryType',
  'location',
];

/**
 * Compare two orders field-by-field.
 * @param {object} primary   - original order from checkout
 * @param {object} secondary - webhook / API submitted order
 * @returns {{ result: 'MATCH'|'MISMATCH'|'PARTIAL', mismatches: string[], checkedAt: string }}
 */
function verifyEntries(primary, secondary) {
  const mismatches = [];

  // Compare scalar fields
  for (const field of COMPARISON_FIELDS) {
    const a = (primary[field] || '').toString().trim().toLowerCase();
    const b = (secondary[field] || '').toString().trim().toLowerCase();
    if (a !== b) mismatches.push(field);
  }

  // Compare items (product IDs and quantities)
  const primaryItems  = normalizeItems(primary.items  || []);
  const secondaryItems = normalizeItems(secondary.items || []);
  if (JSON.stringify(primaryItems) !== JSON.stringify(secondaryItems)) {
    mismatches.push('items');
  }

  const result =
    mismatches.length === 0
      ? 'MATCH'
      : mismatches.length <= 2
      ? 'PARTIAL'
      : 'MISMATCH';

  return {
    result,
    mismatches,
    checkedAt: new Date().toISOString(),
  };
}

/** Normalize items array for comparison — sorted by productId */
function normalizeItems(items) {
  return [...items]
    .map((i) => ({ productId: i.productId || i.name, qty: i.qty }))
    .sort((a, b) => String(a.productId).localeCompare(String(b.productId)));
}

module.exports = { verifyEntries };
