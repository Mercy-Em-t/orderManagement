'use client';

import { useState, useTransition } from 'react';
import { createOrder } from '@/app/actions/orders';
import { OrderItem } from '@/lib/schemas';

type Shop = {
  id: string;
  name: string;
  category: string;
  products: { id: string, name: string, price: number }[];
};

export default function OrderForm({ shops }: { shops: Shop[] }) {
  const [step, setStep] = useState(1);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [customer, setCustomer] = useState<{
    name: string;
    phone: string;
    deliveryType: 'pickup' | 'delivery';
    location: string;
    notes: string;
  }>({ name: '', phone: '', deliveryType: 'pickup', location: '', notes: '' });
  const [isPending, startTransition] = useTransition();
  const [orderResult, setOrderResult] = useState<any>(null);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        return prev.map(i => i.productId === product.id ? { ...i, qty: i.qty + 1, subtotal: (i.qty + 1) * i.price! } : i);
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, qty: 1, subtotal: product.price }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
  };

  const total = cart.reduce((sum, i) => sum + i.subtotal!, 0);

  const handleSubmit = async () => {
    if (!selectedShop) return;
    startTransition(async () => {
      try {
        const result = await createOrder({
          customerName: customer.name,
          phone: customer.phone,
          shopId: selectedShop.id,
          items: cart,
          deliveryType: customer.deliveryType,
          location: customer.location,
          notes: customer.notes
        });
        setOrderResult(result);
        setStep(4);
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  if (step === 4 && orderResult) {
    return (
      <div className="glass-card max-w-xl mx-auto text-center py-12 space-y-6">
        <div className="w-20 h-20 bg-success/20 text-success rounded-full flex items-center justify-center text-4xl mx-auto animate-bounce">
          ✓
        </div>
        <div>
          <h2 className="text-2xl font-bold">Order Placed!</h2>
          <p className="text-muted text-sm mt-2">Your order ID is <span className="text-accent font-mono font-bold">{orderResult.orderId}</span></p>
        </div>
        <p className="text-sm px-10">We've notified the shop. You can track your order status in real-time or via the tracking link sent to your phone.</p>
        <button onClick={() => window.location.reload()} className="btn-primary w-full mt-6">Place Another Order</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Steps Indicator */}
      <div className="flex items-center justify-center gap-4">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step >= s ? 'bg-accent text-white' : 'bg-card border border-border text-muted'}`}>
              {s}
            </div>
            {s < 3 && <div className={`w-8 h-[2px] ${step > s ? 'bg-accent' : 'bg-border'}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Shop */}
      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Choose a Shop</h2>
            <p className="text-muted text-sm mt-1">Select where you'd like to order from today.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {shops.map(shop => (
              <div 
                key={shop.id} 
                onClick={() => { setSelectedShop(shop); setStep(2); }}
                className="glass-card cursor-pointer group hover:bg-accent/5 transition-all text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-bg border border-border flex items-center justify-center text-3xl mx-auto group-hover:scale-110 transition-transform shadow-lg">
                  {shop.category === 'Food' ? '🍔' : shop.category === 'Groceries' ? '🛒' : '👕'}
                </div>
                <div>
                  <h3 className="font-bold">{shop.name}</h3>
                  <p className="text-[10px] text-muted uppercase tracking-widest font-bold">{shop.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Select Items */}
      {step === 2 && selectedShop && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <button onClick={() => { setStep(1); setSelectedShop(null); setCart([]); }} className="text-xs text-muted hover:text-accent transition-colors flex items-center gap-1 mb-2">
                  ← Change Shop
                </button>
                <h2 className="text-2xl font-bold">{selectedShop.name} Menu</h2>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedShop.products.map(product => (
                <div key={product.id} className="glass-card flex items-center justify-between p-4 group">
                  <div>
                    <p className="text-sm font-bold">{product.name}</p>
                    <p className="text-xs text-accent font-mono font-bold">₦{product.price.toLocaleString()}</p>
                  </div>
                  <button 
                    onClick={() => addToCart(product)}
                    className="w-10 h-10 rounded-lg bg-bg border border-border flex items-center justify-center text-xl hover:bg-accent hover:text-white transition-all active:scale-90"
                  >
                    +
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="glass-card flex flex-col h-fit sticky top-24">
            <h3 className="font-bold border-b border-white/5 pb-4 mb-4 flex items-center justify-between">
              Your Basket <span className="bg-accent/20 text-accent text-[10px] px-2 py-0.5 rounded">{cart.length}</span>
            </h3>
            <div className="space-y-4 flex-1 overflow-y-auto max-h-[400px] mb-6">
              {cart.map(item => (
                <div key={item.productId} className="flex justify-between items-start text-xs group">
                  <div className="flex gap-2">
                    <span className="font-bold text-accent">{item.qty}x</span>
                    <span>{item.name}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono text-muted">₦{item.subtotal!.toLocaleString()}</span>
                    <button onClick={() => removeFromCart(item.productId)} className="text-[9px] text-danger opacity-0 group-hover:opacity-100 transition-opacity uppercase font-bold">Remove</button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && <p className="text-center py-10 text-muted opacity-50 italic">Your basket is empty</p>}
            </div>
            <div className="border-t border-white/5 pt-4 space-y-4">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-accent-2 font-mono">₦{total.toLocaleString()}</span>
              </div>
              <button 
                disabled={cart.length === 0}
                onClick={() => setStep(3)}
                className="btn-primary w-full disabled:opacity-30"
              >
                Checkout Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Logistics & Privacy */}
      {step === 3 && (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="text-center">
            <button onClick={() => setStep(2)} className="text-xs text-muted hover:text-accent transition-colors flex items-center gap-1 mx-auto mb-2">
              ← Back to menu
            </button>
            <h2 className="text-2xl font-bold">Finalize Order</h2>
            <p className="text-muted text-sm mt-1">Quick details to get your items moving.</p>
          </div>

          <div className="glass-card space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-muted ml-1">Your Name</label>
                <input 
                  type="text" value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})}
                  className="w-full bg-bg/50 border border-border rounded-lg px-4 py-3 text-sm focus:border-accent outline-none" placeholder="e.g. John Doe"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-muted ml-1">Phone Number</label>
                <input 
                  type="text" value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})}
                  className="w-full bg-bg/50 border border-border rounded-lg px-4 py-3 text-sm focus:border-accent outline-none" placeholder="+234..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-muted ml-1">Delivery Preference</label>
              <div className="flex gap-4">
                <button 
                  onClick={() => setCustomer({...customer, deliveryType: 'pickup'})}
                  className={`flex-1 py-3 rounded-lg border text-xs font-bold transition-all ${customer.deliveryType === 'pickup' ? 'bg-accent/20 border-accent text-accent' : 'border-border text-muted hover:border-accent/40'}`}
                >
                  Pickup
                </button>
                <button 
                  onClick={() => setCustomer({...customer, deliveryType: 'delivery'})}
                  className={`flex-1 py-3 rounded-lg border text-xs font-bold transition-all ${customer.deliveryType === 'delivery' ? 'bg-accent/20 border-accent text-accent' : 'border-border text-muted hover:border-accent/40'}`}
                >
                  Home Delivery
                </button>
              </div>
            </div>

            {customer.deliveryType === 'delivery' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-muted ml-1">Location / Address</label>
                <input 
                  type="text" value={customer.location} onChange={e => setCustomer({...customer, location: e.target.value})}
                  className="w-full bg-bg/50 border border-border rounded-lg px-4 py-3 text-sm focus:border-accent outline-none" placeholder="House number, Street, City..."
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-muted ml-1">Notes (Optional)</label>
              <textarea 
                value={customer.notes} onChange={e => setCustomer({...customer, notes: e.target.value})}
                className="w-full bg-bg/50 border border-border rounded-lg px-4 py-3 text-sm focus:border-accent outline-none h-24 resize-none" placeholder="Allergies, door codes, etc."
              ></textarea>
            </div>

            <button 
              disabled={isPending || !customer.name || !customer.phone || (customer.deliveryType === 'delivery' && !customer.location)}
              onClick={handleSubmit} 
              className="btn-primary w-full py-4 text-lg font-black mt-4 disabled:opacity-30"
            >
              {isPending ? 'Processing...' : `Pay & Place Order · ₦${total.toLocaleString()}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

