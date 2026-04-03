import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/health
 * ---------------------------------------------------------------------------
 * Production health check endpoint.
 * Returns 200 if the service and database are reachable, 503 otherwise.
 * Use this with Vercel monitoring, UptimeRobot, or any external status page.
 */
export async function GET() {
  const startTime = Date.now();

  try {
    // Lightweight DB ping — counts rows in ApiKey table (fast index scan)
    await prisma.$queryRaw`SELECT 1`;

    const latencyMs = Date.now() - startTime;

    return NextResponse.json(
      {
        status: 'ok',
        system: process.env.SYSTEM_NAME || 'Multi-Shop Ordering System V2',
        environment: process.env.NODE_ENV || 'development',
        database: 'connected',
        latency_ms: latencyMs,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Health Check] Database unreachable:', error.message);

    return NextResponse.json(
      {
        status: 'degraded',
        database: 'unreachable',
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
