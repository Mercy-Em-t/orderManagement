import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Proxy / Middleware (proxy.ts)
 * ---------------------------------------------------------------------------
 * Handles:
 *   1. IP-level global rate limiting (all routes)
 *   2. API key presence check for /api/external/* routes
 *   3. Per-API-key rate limiting (more precise than IP-based)
 *   4. Global security headers
 *
 * NOTE: Prisma (DB) cannot run in this Edge runtime.
 *       Cryptographic key hash validation happens inside each route handler.
 */

// ── Configuration ─────────────────────────────────────────────────────────────
const GLOBAL_LIMIT = 100;
const API_KEY_LIMIT = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '60', 10);
const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_SECONDS || '60', 10) * 1000;

// ── In-memory stores ───────────────────────────────────────────────────────────
const ipStore = new Map<string, { count: number; resetAt: number }>();
const keyStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(
  store: Map<string, { count: number; resetAt: number }>,
  identifier: string,
  limit: number
): { allowed: boolean; remaining: number; retryAfter: number } {
  const now = Date.now();
  const entry = store.get(identifier);

  if (!entry || now > entry.resetAt) {
    store.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: limit - 1, retryAfter: 0 };
  }

  if (entry.count >= limit) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, retryAfter };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, retryAfter: 0 };
}

// Purge stale entries every window to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of ipStore.entries()) if (now > v.resetAt) ipStore.delete(k);
  for (const [k, v] of keyStore.entries()) if (now > v.resetAt) keyStore.delete(k);
}, WINDOW_MS);

// ── Main proxy function ────────────────────────────────────────────────────────
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';

  // ── 1. Global IP-level rate limiting ────────────────────────────────────────
  const ipCheck = checkRateLimit(ipStore, ip, GLOBAL_LIMIT);
  if (!ipCheck.allowed) {
    return new NextResponse(
      JSON.stringify({ error: 'Too Many Requests', message: `Try again in ${ipCheck.retryAfter}s.` }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(ipCheck.retryAfter),
        },
      }
    );
  }

  // ── 2. External API protection ───────────────────────────────────────────────
  if (pathname.startsWith('/api/external')) {
    const apiKey = request.headers.get('x-api-key');

    if (!apiKey) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized', message: 'Missing x-api-key header' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Per-API-key rate limiting (stricter than global IP limit)
    const keyCheck = checkRateLimit(keyStore, apiKey, API_KEY_LIMIT);
    if (!keyCheck.allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'Too Many Requests', message: `Rate limit exceeded. Retry in ${keyCheck.retryAfter}s.` }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(keyCheck.retryAfter),
            'X-RateLimit-Limit': String(API_KEY_LIMIT),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', String(API_KEY_LIMIT));
    response.headers.set('X-RateLimit-Remaining', String(keyCheck.remaining));
    return response;
  }

  // ── 3. Global security headers ───────────────────────────────────────────────
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');

  const origin = request.headers.get('origin') || '';
  const allowedOrigin = process.env.ALLOWED_ORIGIN || origin;
  response.headers.set('Access-Control-Allow-Origin', allowedOrigin);
  response.headers.set('Vary', 'Origin');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, x-api-key');

  return response;
}

export const config = {
  matcher: ['/api/:path*', '/((?!_next/static|_next/image|favicon.ico).*)'],
};
