import { NextRequest, NextResponse } from 'next/server';
import { createOrder } from '@/app/actions/orders';
import { createOrderSchema } from '@/lib/schemas';
import { validateApiKey } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Layer 1 — Presence check + rate limit is handled by middleware.ts
    // Layer 2 — DB hash validation (requires Node.js runtime, done here)
    const apiKey = request.headers.get('x-api-key')!; // guaranteed by middleware
    const validKey = await validateApiKey(apiKey);
    if (!validKey) {
      return NextResponse.json({ error: 'Forbidden', message: 'Invalid API Key' }, { status: 403 });
    }

    const body = await request.json();

    // Zod validation — extra structural guard for API callers
    const validated = createOrderSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation Failed', details: validated.error.errors.map((e) => e.message) },
        { status: 422 }
      );
    }

    const order = await createOrder(body, validKey.systemId);

    return NextResponse.json(
      {
        success: true,
        message: 'Order received and verified',
        orderId: order.orderId,
        trackingUrl: `${request.nextUrl.origin}/track/${order.orderId}`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('External API Order Error:', error);
    return NextResponse.json({ error: 'Internal Server Error', message: error.message }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-api-key',
    },
  });
}
