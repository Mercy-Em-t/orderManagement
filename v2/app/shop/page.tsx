import { getOrders, getShops } from '@/app/actions/queries';
import ShopOrderList from '@/app/shop/shop-order-list';
import { AutoRefresh } from '@/app/components/auto-refresh';

export const dynamic = 'force-dynamic';

export default async function ShopPanel() {
  const shops = await getShops();
  const allOrders = await getOrders();
  
  // In a real production app, this would be filtered by the logged-in user's shopId.
  // For this V2 demo, we'll show all orders but categorize them by shop.
  
  return (
    <div className="space-y-10">
      <AutoRefresh intervalMs={5000} />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gradient">Shop Fulfillment Center</h2>
          <p className="text-muted text-sm">Manage incoming orders, update progress, and coordinate delivery.</p>
        </div>
      </div>

      <div className="space-y-12">
        {shops.map((shop: { id: string; name: string; category: string }) => {
          const shopOrders = allOrders.filter((o: { shopId: string }) => o.shopId === shop.id);
          const pendingCount = shopOrders.filter((o: { status: string }) => o.status === 'pending').length;

          return (
            <section key={shop.id} className="space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-card border border-border flex items-center justify-center text-xl shadow-inner">
                    {shop.category === 'Food' ? '🍔' : shop.category === 'Groceries' ? '🛒' : '👕'}
                  </div>
                  <div>
                    <h3 className="text-xl font-black">{shop.name}</h3>
                    <p className="text-xs text-muted uppercase tracking-widest font-bold">{shop.category}</p>
                  </div>
                </div>
                {pendingCount > 0 && (
                  <div className="px-3 py-1 rounded-full bg-warn/10 border border-warn/20 text-warn text-[10px] font-bold uppercase tracking-widest animate-bounce">
                    {pendingCount} New Orders
                  </div>
                )}
              </div>

              <ShopOrderList orders={shopOrders} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
