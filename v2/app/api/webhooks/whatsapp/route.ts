import { NextRequest, NextResponse } from 'next/server';
import { shopDecision } from '@/app/actions/orders';

/**
 * WhatsApp Webhook Callback handler (e.g., via Twilio).
 * Receives the POST request when a shop taps an interactive button.
 */
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || '';
    
    let body = '';
    // Handle form-data (Twilio default)
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData();
      body = formData.get('Body')?.toString() || ''; // Twilio puts the reply body here
    } else {
      // Handle JSON just in case (Meta Cloud API style)
      const json = await request.json();
      body = json.Body || json.text || json.button_payload || '';
    }

    console.log(`[WhatsApp Webhook] Received payload: ${body}`);

    if (body.startsWith('accept_')) {
      const orderId = body.replace('accept_', '');
      await shopDecision(orderId, 'accepted');
      console.log(`[WhatsApp Webhook] Successfully marked order ${orderId} as accepted.`);
      
      // We would respond back to Twilio with TwiML to confirm receipt
      return new NextResponse('<Response><Message>Order Accepted.</Message></Response>', {
        headers: {
          'Content-Type': 'text/xml'
        }
      });
    }

    if (body.startsWith('reject_')) {
      const orderId = body.replace('reject_', '');
      await shopDecision(orderId, 'rejected');
      console.log(`[WhatsApp Webhook] Successfully marked order ${orderId} as rejected.`);
      
      return new NextResponse('<Response><Message>Order Rejected.</Message></Response>', {
        headers: {
          'Content-Type': 'text/xml'
        }
      });
    }

    console.warn('[WhatsApp Webhook] Unrecognized payload format.');
    return NextResponse.json({ success: true, warning: 'Unrecognized action' }, { status: 200 });

  } catch (error: any) {
    console.error('[WhatsApp Webhook] Error:', error.message);
    return NextResponse.json({ error: 'Webhook processing failed', details: error.message }, { status: 500 });
  }
}
