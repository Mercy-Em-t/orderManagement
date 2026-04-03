/**
 * In-Memory Rate Limiter (Sliding Window)
 * ---------------------------------------------------------------------------
 * Suitable for single-process/dev. For multi-instance Vercel deployments,
 * replace the `store` Map with an Upstash Redis client.
 *
 * Usage:
 *   const result = await rateLimit(identifier);
 *   if (!result.success) return 429 response with result.retryAfter
 */

const MAX = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '60', 10);
const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_SECONDS || '60', 10) * 1000;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// In-memory store: key → { count, resetAt }
const store = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  retryAfter?: number; // seconds until window resets
}

export function rateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  const entry = store.get(identifier);

  if (!entry || now > entry.resetAt) {
    // New window
    store.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { success: true, remaining: MAX - 1 };
  }

  if (entry.count >= MAX) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return { success: false, remaining: 0, retryAfter };
  }

  entry.count += 1;
  return { success: true, remaining: MAX - entry.count };
}

/** Periodically purge expired entries to prevent memory leaks */
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) store.delete(key);
  }
}, WINDOW_MS);
