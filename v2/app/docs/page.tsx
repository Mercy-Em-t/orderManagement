import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'API Integration Hub | Order OS',
  description: 'Official API documentation for connecting frontends to the master SaaS Order Engine.',
};

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-cyan-500/30">
      {/* ── HEADER ── */}
      <header className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-white/90">SaaS Integration Engine</span>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/admin" className="text-white/60 hover:text-white transition-colors">Admin Dashboard</Link>
            <Link href="/shop" className="text-white/60 hover:text-white transition-colors">Shop Terminal</Link>
            <div className="px-4 py-1.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              v2.0 API Docs
            </div>
          </nav>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="pt-32 pb-24 max-w-4xl mx-auto px-6">
        
        <div className="mb-16 text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white/90 to-white/50 bg-clip-text text-transparent">
            External System Integration
          </h1>
          <p className="text-lg text-white/50 max-w-2xl mx-auto">
            How to seamlessly connect your custom E-Commerce site, POS, or Mobile App into our Master System to receive orders, coordinate shops, and give instant customer feedback.
          </p>
        </div>

        {/* ── THE LIFECYCLE ── */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
            <span className="text-cyan-400">01.</span> The Master Lifecycle
          </h2>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 space-y-6">
            <p className="text-white/70 leading-relaxed">
              When you use our SaaS engine, your custom Next.js frontend or Shop no longer processes complex logic. You simply act as a display window. We do the heavy lifting.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <h3 className="font-semibold text-white mb-2">1. The Client (You)</h3>
                <p className="text-sm text-white/50">Online customer clicks "Checkout" on your e-commerce site. You send a single API payload to us.</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <h3 className="font-semibold text-white mb-2">2. The Shop (Us)</h3>
                <p className="text-sm text-white/50">We verify pricing (Zero-Trust), create the order, and automatically alert the target Shop via WhatsApp Webhooks to ACCEPT the order.</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <h3 className="font-semibold text-white mb-2">3. The Customer</h3>
                <p className="text-sm text-white/50">We generate a live `trackingUrl` for the customer. As the Shop prepares the food, the customer sees it live in our Tracker UI.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── AUTHENTICATION ── */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
            <span className="text-cyan-400">02.</span> Authentication
          </h2>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8">
            <p className="text-white/70 mb-4">
              All API requests must include an <code className="bg-white/10 px-2 py-1 rounded text-cyan-400 text-sm">x-api-key</code> in the header. API keys are strictly bound to your specific Tenant/System. Do not expose this key to browsers; call our API from your server backend.
            </p>
            <div className="bg-[#0a0a0a] rounded-xl p-4 border border-white/10 font-mono text-sm overflow-x-auto">
              <div className="text-cyan-400">POST <span className="text-white">/api/external/orders</span></div>
              <div className="text-white/50 mt-2">Headers:</div>
              <div className="text-white mt-1">  Content-Type: <span className="text-green-400">application/json</span></div>
              <div className="text-white">  x-api-key: <span className="text-green-400">sk_12345abcdef</span></div>
            </div>
          </div>
        </section>

        {/* ── CREATE ORDER ── */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
            <span className="text-cyan-400">03.</span> Injecting an Order
          </h2>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 space-y-6">
            <p className="text-white/70">
              When a customer completes checkout on your platform, your backend sends this payload to our Engine.
            </p>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-white/40 mb-3 uppercase tracking-wider">Request Payload</h4>
                <div className="bg-[#0a0a0a] rounded-xl p-4 border border-white/10 font-mono text-xs md:text-sm text-green-300 overflow-x-auto h-full">
<pre>{`{
  "customerName": "John Doe",
  "phone": "+254700112233",
  "shopId": "shop-12345",
  "deliveryType": "delivery",
  "location": "Upperhill, Nairobi",
  "notes": "No onions please",
  "items": [
    {
      "productId": "prod-abc",
      "qty": 2
    }
  ]
}`}</pre>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-white/40 mb-3 uppercase tracking-wider">Success Response (201)</h4>
                <div className="bg-[#0a0a0a] rounded-xl p-4 border border-white/10 font-mono text-xs md:text-sm text-cyan-300 overflow-x-auto h-full">
<pre>{`{
  "success": true,
  "message": "Order received and verified",
  "orderId": "ORD-627340",
  "trackingUrl": "https://your-domain.com/track/ORD-627340"
}`}</pre>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl flex gap-4 items-start">
              <span className="text-2xl">🛡️</span>
              <div>
                <h4 className="font-medium text-orange-400">Zero-Trust Price Verification</h4>
                <p className="text-sm text-white/60 mt-1">
                  Notice how you don't send the price of the items in the payload? Our Master System ignores client-side prices. We look up the <code className="bg-white/10 px-1 rounded">productId</code> in the database and construct the true subtotal internally to prevent hacking.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* ── CUSTOMER FEEDBACK ── */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
            <span className="text-cyan-400">04.</span> Customer Feedback & Tracking
          </h2>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8">
            <p className="text-white/70 leading-relaxed mb-6">
              When we return the <code className="bg-white/10 px-2 py-1 rounded text-cyan-400">trackingUrl</code> in the success response, your frontend should immediately redirect the customer to it.
            </p>
            <p className="text-white/70 leading-relaxed">
              This URL (e.g. <span className="text-white bg-white/5 py-1 px-2 rounded">/track/ORD-627340</span>) provides a beautiful, live-updating timeline to the customer. When the Shop owner clicks "Accept" on WhatsApp, or when the Admin moves the order to "Ready", the Tracking URL updates instantly. No further API calls are needed from your side!
            </p>
          </div>
        </section>

      </main>
    </div>
  );
}
