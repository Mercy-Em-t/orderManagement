import { NextRequest, NextResponse } from 'next/server';
import { updateOrderStatus } from '@/app/actions/orders';
import { updateStatusSchema } from '@/lib/schemas';
import { validateApiKey } from '@/lib/auth';

/**
 * API Endpoint for external shop systems to report order status changes.
 * Secured by x-api-key proxy.
 */

export async function POST(request: NextRequest) {
  try {
    // 0. API Key DB Validation
    const apiKey = request.headers.get('x-api-key');
    if (!apiKey) return NextResponse.json({ error: 'Missing API Key' }, { status: 401 });
    const validKey = await validateApiKey(apiKey);
    if (!validKey) return NextResponse.json({ error: 'Invalid API Key' }, { status: 403 });

    const body = await request.json();
    
    // 1. Zod Validation
    const validated = updateStatusSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ 
        error: 'Validation Failed', 
        details: validated.error.errors.map(e => e.message) 
      }, { status: 422 });
    }

    const { orderId, newStatus, actor, notes } = validated.data;

    // 2. Perform the update
    const order = await updateOrderStatus(orderId, newStatus, actor, notes);

    return NextResponse.json({
      success: true,
      message: `Order status synchronized: ${newStatus}`,
      orderId: order.orderId,
      status: order.status
    }, { status: 200 });

  } catch (error: any) {
    console.error('External Status Update Error:', error);
    return NextResponse.json({ 
      error: 'Sync Failure', 
      message: error.message 
    }, { status: 500 });
  }
}
