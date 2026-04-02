import { NextRequest, NextResponse } from 'next/server';
import { createOrder } from '@/app/actions/orders';
import { createOrderSchema } from '@/lib/schemas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 1. Zod Validation (Extra layer for API)
    const validated = createOrderSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ 
        error: 'Validation Failed', 
        details: validated.error.errors.map(e => e.message) 
      }, { status: 422 });
    }

    // 2. Call the business logic (Server Action can be reused internally)
    const order = await createOrder(body);

    return NextResponse.json({
      success: true,
      message: 'Order received and verified',
      orderId: order.orderId,
      trackingUrl: `${request.nextUrl.origin}/track/${order.orderId}`
    }, { status: 201 });

  } catch (error: any) {
    console.error('External API Order Error:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error', 
      message: error.message 
    }, { status: 500 });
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
