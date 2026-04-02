export default function ProcessMap() {
  return (
    <div className="space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black tracking-tight text-gradient">System Logic & Flow</h2>
        <p className="text-muted text-sm max-w-2xl mx-auto leading-relaxed">
          The hybrid system ensures 100% order reliability by combining primary checkout data with secondary webhook redundancy, verified by our automated engine.
        </p>
      </div>

      <div className="space-y-16 py-10">
        {/* Phase 1: Ingestion */}
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent border border-accent/20 flex items-center justify-center font-bold text-sm">1</div>
            <h3 className="text-xl font-bold tracking-tight uppercase">Dual-Entry Ingestion</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-card relative group hover:border-accent transition-all">
              <div className="absolute -top-3 -right-3 px-3 py-1 rounded-full bg-accent text-[10px] font-bold uppercase tracking-widest shadow-lg">Primary</div>
              <h4 className="font-bold text-lg mb-2 flex items-center gap-2">🌐 Website Checkout</h4>
              <p className="text-xs text-muted leading-relaxed">Customer enters order details on the interactive form. Direct entry into the Prisma database.</p>
            </div>
            <div className="glass-card relative group hover:border-accent transition-all">
              <div className="absolute -top-3 -right-3 px-3 py-1 rounded-full bg-accent-2 text-[10px] font-bold uppercase tracking-widest shadow-lg text-bg">Secondary</div>
              <h4 className="font-bold text-lg mb-2 flex items-center gap-2">🔗 API / Webhook</h4>
              <p className="text-xs text-muted leading-relaxed">External systems (inventory, social ads) send a redundant payload to catch discrepancies.</p>
            </div>
          </div>
        </div>

        {/* Phase 2: Verification */}
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent-2 border border-accent-2/20 flex items-center justify-center font-bold text-sm text-bg">2</div>
            <h3 className="text-xl font-bold tracking-tight uppercase">Verification Engine</h3>
          </div>
          
          <div className="glass-card bg-linear-to-br from-bg to-card text-center py-10 space-y-4">
            <div className="w-20 h-20 bg-accent/20 text-accent rounded-2xl flex items-center justify-center text-4xl mx-auto shadow-inner">⚡</div>
            <h4 className="text-xl font-black">Automated Cross-Check</h4>
            <p className="text-xs text-muted max-w-lg mx-auto">Compare customerName, items, and total between both sources. Mismatches are flagged instantly for manual Admin review.</p>
            <div className="flex justify-center gap-4 pt-4">
              <span className="badge bg-success/10 text-success border-success/20">MATCH</span>
              <span className="badge bg-danger/10 text-danger border-danger/20">MISMATCH</span>
              <span className="badge bg-warn/10 text-warn border-warn/20">PARTIAL</span>
            </div>
          </div>
        </div>

        {/* Phase 3: Fulfillment */}
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-purple-400 border border-purple-400/20 flex items-center justify-center font-bold text-sm">3</div>
            <h3 className="text-xl font-bold tracking-tight uppercase">Shop Lifecycle</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            {['ACCEPTED', 'PREPARING', 'READY', 'COMPLETED'].map((step, i) => (
              <div key={step} className="glass-card space-y-2 group hover:scale-105 transition-transform duration-300">
                 <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center text-[10px] mx-auto font-bold text-muted group-hover:text-accent transition-colors">{i+1}</div>
                 <p className="text-xs font-black tracking-widest">{step}</p>
                 <p className="text-[10px] text-muted">{i === 0 ? 'Shop decision' : i === 1 ? 'Internal processing' : i === 2 ? 'Customer notified' : 'Order closed'}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Phase 4: Notifications */}
        <div className="space-y-8 pb-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-warn border border-warn/20 flex items-center justify-center font-bold text-sm text-bg">4</div>
            <h3 className="text-xl font-bold tracking-tight uppercase">Communication Triggers</h3>
          </div>
          <div className="glass-card grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <p className="text-xs font-bold text-accent">Order Receipt</p>
              <p className="text-[10px] text-muted italic">"Thank you! Your order has been received and is being verified..."</p>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold text-accent">Ready for Pickup</p>
              <p className="text-[10px] text-muted italic">"Good news! Your order is ready. Please click here to pay..."</p>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold text-accent">Review Request</p>
              <p className="text-[10px] text-muted italic">"How was your experience? Rates us and tell us how we did..."</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
