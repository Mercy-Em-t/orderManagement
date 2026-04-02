'use client';

import { useState, useTransition } from 'react';
import { shopDecision, updateOrderStatus } from '@/app/actions/orders';

type ShopOrderListProps = {
  orders: any[];
};

export default function ShopOrderList({ orders }: ShopOrderListProps) {
  const [isPending, startTransition] = useTransition();

  const handleDecision = async (orderId: string, decision: 'accepted' | 'rejected') => {
    startTransition(async () => {
      try {
        await shopDecision(orderId, decision);
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    startTransition(async () => {
      try {
        await updateOrderStatus(orderId, newStatus, 'shop');
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {orders.length === 0 ? (
        <div className="md:col-span-2 py-10 border-2 border-dashed border-border rounded-xl text-center text-muted flex flex-col items-center gap-3">
          <p className="text-sm">No orders currently assigned to this shop.</p>
        </div>
      ) : (
        orders.map(order => (
          <div key={order.id} className="glass-card group flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                <span className="font-mono text-xs text-accent-2 font-bold uppercase">{order.orderId}</span>
                <StatusBadge status={order.status} />
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-xs">👤</div>
                  <div>
                    <p className="text-sm font-bold">{order.customer.name}</p>
                    <p className="text-[10px] text-muted">{order.customer.phone}</p>
                  </div>
                </div>

                <div className="bg-bg/40 rounded-lg p-4 space-y-2">
                  {order.items.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-xs">
                      <span>{item.qty}x {item.name}</span>
                      <span className="font-mono text-muted">₦{item.subtotal.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-white/5 flex justify-between font-bold text-sm">
                    <span>Total</span>
                    <span className="text-accent-2 font-mono">₦{order.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-white/5">
              {order.status === 'pending' && (
                <>
                  <button 
                    disabled={isPending}
                    onClick={() => handleDecision(order.id, 'accepted')}
                    className="flex-1 py-2 rounded-lg bg-success/20 border border-success/30 text-success text-[10px] font-bold uppercase hover:bg-success/30 transition-all disabled:opacity-50"
                  >
                    Accept
                  </button>
                  <button 
                    disabled={isPending}
                    onClick={() => handleDecision(order.id, 'rejected')}
                    className="flex-1 py-2 rounded-lg bg-danger/20 border border-danger/30 text-danger text-[10px] font-bold uppercase hover:bg-danger/30 transition-all disabled:opacity-50"
                  >
                    Reject
                  </button>
                </>
              )}

              {order.status === 'accepted' && (
                <button 
                  disabled={isPending}
                  onClick={() => handleStatusUpdate(order.id, 'preparing')}
                  className="flex-1 py-2 rounded-lg bg-purple-400/20 border border-purple-400/30 text-purple-400 text-[10px] font-bold uppercase hover:bg-purple-400/30 transition-all disabled:opacity-50"
                >
                  Start Preparing
                </button>
              )}

              {order.status === 'preparing' && (
                <button 
                  disabled={isPending}
                  onClick={() => handleStatusUpdate(order.id, 'ready')}
                  className="flex-1 py-2 rounded-lg bg-accent/20 border border-accent/30 text-accent text-[10px] font-bold uppercase hover:bg-accent/30 transition-all disabled:opacity-50"
                >
                  Set as Ready
                </button>
              )}

              {order.status === 'ready' && (
                <button 
                  disabled={isPending}
                  onClick={() => handleStatusUpdate(order.id, 'completed')}
                  className="flex-1 py-2 rounded-lg bg-success/20 border border-success/30 text-success text-[10px] font-bold uppercase hover:bg-success/30 transition-all disabled:opacity-50"
                >
                  Complete Order
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'bg-warn/10 text-warn border-warn/20',
    accepted: 'bg-blue-400/10 text-blue-400 border-blue-400/20',
    preparing: 'bg-purple-400/10 text-purple-400 border-purple-400/20',
    ready: 'bg-accent/10 text-accent border-accent/20',
    completed: 'bg-success/10 text-success border-success/20',
    rejected: 'bg-danger/10 text-danger border-danger/20',
    cancelled: 'bg-muted/10 text-muted border-muted/20',
  };
  
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[status] || styles.pending}`}>
      {status}
    </span>
  );
}
