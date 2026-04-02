import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { validateApiKey } from './lib/auth';

// In-memory rate limiting (Note: In actual multi-instance production, use Redis)
const rateLimitMap = new Map<string, { count: number; reset: number }>();
const LIMIT = 50; // requests
const WINDOW = 60 * 1000; // 1 minute

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = request.ip || '127.0.0.1';

  // 1. Rate Limiting
  const now = Date.now();
  const userData = rateLimitMap.get(ip) || { count: 0, reset: now + WINDOW };

  if (now > userData.reset) {
    userData.count = 1;
    userData.reset = now + WINDOW;
  } else {
    userData.count++;
  }
  rateLimitMap.set(ip, userData);

  if (userData.count > LIMIT) {
    return new NextResponse(JSON.stringify({ error: 'Too many requests' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 2. API Key Protection for External Routes
  if (pathname.startsWith('/api/external')) {
    const apiKey = request.headers.get('x-api-key');

    if (!apiKey) {
      return new NextResponse(JSON.stringify({ error: 'Missing API Key' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const validKey = await validateApiKey(apiKey);
    if (!validKey) {
      return new NextResponse(JSON.stringify({ error: 'Invalid or expired API Key' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Add role to headers for the route handler
    const response = NextResponse.next();
    response.headers.set('x-api-role', validKey.role);
    return response;
  }

  // 3. Global CORS and Security Headers
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  
  // CORS (Adjust origins for production)
  response.headers.set('Access-Control-Allow-Origin', '*'); 
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, x-api-key');

  return response;
}

export const config = {
  matcher: ['/api/:path*', '/((?!_next/static|_next/image|favicon.ico).*)'],
};
