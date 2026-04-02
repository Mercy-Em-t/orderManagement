/**
 * Generates a unique, human-readable order ID.
 * Format: ORD-XXXXXX (where X is a digit)
 */
export function generateOrderId(): string {
  const digits = Math.floor(100000 + Math.random() * 900000); // 6 digits
  return `ORD-${digits}`;
}
