import { getOrderByReadableId } from '@/app/actions/queries';
import { notFound } from 'next/navigation';
import { AutoRefresh } from '@/app/components/auto-refresh';

export const dynamic = 'force-dynamic';

export default async function TrackOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderByReadableId(id);

  if (!order) {
    notFound();
  }

  const steps = [
    { status: 'pending', label: 'Ordered', icon: '📝' },
    { status: 'accepted', label: 'Accepted', icon: '🤝' },
    { status: 'preparing', label: 'Preparing', icon: '👨‍🍳' },
    { status: 'ready', label: 'Ready for Pickup', icon: '🎁' },
    { status: 'completed', label: 'Collected', icon: '✨' },
  ];

  const currentStepIndex = steps.findIndex((s: any) => s.status === order.status);

  return (
    <div className="max-w-3xl mx-auto space-y-12 py-10 animate-in fade-in duration-700">
      <AutoRefresh intervalMs={6000} />
      <div className="text-center space-y-4">
        <span className="badge bg-accent/20 text-accent border-accent/20 mb-2">Order Tracking</span>
        <h2 className="text-4xl font-black tracking-tighter">Status for <span className="text-accent font-mono">{order.orderId}</span></h2>
        <p className="text-muted text-sm">Real-time updates directly from {order.shop.name}.</p>
      </div>

      {/* Progress Stepper */}
      <div className="glass-card flex items-center justify-between px-10 py-12 relative overflow-hidden">
        <div className="absolute top-1/2 left-20 right-20 h-0.5 bg-border -translate-y-1/2 z-0" />
        <div 
           className="absolute top-1/2 left-20 h-0.5 bg-accent -translate-y-1/2 z-0 transition-all duration-1000 ease-out" 
           style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100 * (0.8)}%` }} 
        />
        
        {steps.map((step: any, i: number) => {
          const isActive = i <= currentStepIndex;
          const isCurrent = i === currentStepIndex;

          return (
            <div key={step.status} className="flex flex-col items-center gap-3 z-10 relative">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all duration-500 shadow-lg ${isActive ? 'bg-accent text-white scale-110 shadow-accent/40 ring-4 ring-accent/10' : 'bg-card border border-border text-muted opacity-50'}`}>
                {step.icon}
              </div>
              <div className="text-center">
                <p className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-white' : 'text-muted'}`}>{step.label}</p>
                {isCurrent && <p className="text-[8px] text-accent animate-pulse font-bold mt-0.5">CURRENT</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Details & Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card space-y-6 h-fit">
          <h3 className="font-bold border-b border-border pb-4">Order Summary</h3>
          <div className="space-y-4">
             {order.items.map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-xs font-medium">
                  <span className="text-muted">{item.qty}x {item.name}</span>
                  <span className="font-mono">₦{item.subtotal.toLocaleString()}</span>
                </div>
             ))}
             <div className="pt-4 border-t border-border flex justify-between font-black text-lg">
                <span>Total</span>
                <span className="text-accent-2 font-mono">₦{order.total.toLocaleString()}</span>
             </div>
          </div>
          
          <div className="pt-4 space-y-2">
            <p className="text-[10px] uppercase font-bold text-muted tracking-widest">Delivery Type</p>
            <p className="text-sm font-bold capitalize">{order.deliveryType}</p>
            {order.location && (
               <>
                 <p className="text-[10px] uppercase font-bold text-muted tracking-widest mt-4">Address</p>
                 <p className="text-sm italic">{order.location}</p>
               </>
            )}
          </div>
        </div>

        <div className="glass-card space-y-6">
          <h3 className="font-bold border-b border-border pb-4">Timeline</h3>
          <div className="space-y-6 relative ml-2">
             <div className="absolute top-0 bottom-0 left-2 w-0.5 bg-border z-0" />
             {order.logs.map((log: any, i: number) => (
                <div key={log.id} className="flex gap-6 z-10 relative">
                  <div className={`w-4 h-4 rounded-full mt-1 border-4 border-bg shadow-sm z-10 ${i === 0 ? 'bg-accent' : 'bg-muted'}`} />
                  <div>
                    <p className={`text-xs font-bold capitalize ${i === 0 ? 'text-accent' : ''}`}>{log.status}</p>
                    <p className="text-[10px] text-muted mb-1">{new Date(log.timestamp).toLocaleTimeString()}</p>
                    {log.notes && <p className="text-xs italic text-muted opacity-80 leading-relaxed bg-bg ring-1 ring-border p-2 rounded-lg mt-1">"{log.notes}"</p>}
                  </div>
                </div>
             ))}
          </div>
        </div>
      </div>
      
      {/* Dynamic CTA for Payment/Feedback */}
      {order.status === 'ready' && order.paymentStatus === 'unpaid' && (
         <div className="glass-card bg-accent/10 border-accent/40 text-center space-y-4 py-10 animate-pulse">
            <h3 className="text-xl font-black">Ready for Collection!</h3>
            <p className="text-sm text-muted">Your order is packed and waiting. Please complete payment to get your unique QR code.</p>
            <button className="btn-primary">Complete Payment · ₦{order.total.toLocaleString()}</button>
         </div>
      )}

      <div className="text-center pt-10">
         <p className="text-[10px] text-muted uppercase font-black tracking-widest">Need help? Contact {order.shop.name} at {order.shop.contact}</p>
      </div>
    </div>
  );
}
