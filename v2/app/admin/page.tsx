import { getOrders, getShops, getWallet } from '@/app/actions/queries';
import { updateOrderStatus } from '@/app/actions/orders';
import { AutoRefresh } from '@/app/components/auto-refresh';
import AgentStream from './agent-stream';
import WalletHUD from './wallet-hud';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const orders = (await getOrders()) || [];
  const shops = (await getShops()) || [];
  const wallet = (await getWallet()) || { balance: 0, creditLimit: 0, outstandingLoan: 0, hasActiveLoan: false };

  const totalOrders = orders.length;
  const completedOrders = orders.filter((o: any) => o.status === 'completed').length;
  const pendingOrders = orders.filter((o: any) => o.status === 'pending').length;
  const totalRevenue = orders.reduce((sum: number, o: any) => sum + (o.paymentStatus === 'paid' ? o.total : 0), 0);

  return (
    <div className="space-y-8">
      <AutoRefresh intervalMs={5000} />
      
      {/* WALLET HUD: Consumption & Credit Control */}
      <WalletHUD wallet={wallet} />
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gradient">Admin Command Center</h2>
          <p className="text-muted text-sm">Real-time overview of the multi-shop ecosystem.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 rounded-lg bg-card border border-border text-xs font-semibold hover:bg-border transition-colors">
            Export Report
          </button>
          <div className="h-8 w-[1px] bg-border mx-2" />
          <div className="text-right">
            <p className="text-[10px] text-muted uppercase font-bold tracking-tighter">System Status</p>
            <p className="text-xs font-bold text-success flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" /> Operational
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total orders" value={totalOrders} icon="📦" trend="+12% from yesterday" />
        <MetricCard title="Completion Rate" value={`${totalOrders ? Math.round((completedOrders / totalOrders) * 100) : 0}%`} icon="📈" trend="Steady" />
        <MetricCard title="Pending" value={pendingOrders} icon="⏳" variant="warn" />
        <MetricCard title="Live Revenue" value={`₦${totalRevenue.toLocaleString()}`} icon="💰" variant="success" />
      </div>

      {/* Main Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Orders Table */}
        <div className="lg:col-span-2 glass-card !p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-bold">Recent Orders</h3>
            <span className="text-[10px] text-muted bg-bg px-2 py-0.5 rounded border border-border uppercase">Live Stream</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg/50 text-[10px] uppercase tracking-wider text-muted font-bold">
                  <th className="px-6 py-3 border-b border-border">Order ID</th>
                  <th className="px-6 py-3 border-b border-border">Customer</th>
                  <th className="px-6 py-3 border-b border-border">Shop</th>
                  <th className="px-6 py-3 border-b border-border">Status</th>
                  <th className="px-6 py-3 border-b border-border">Total</th>
                  <th className="px-6 py-3 border-b border-border">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {orders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 border-b border-border">
                      <span className="font-mono text-accent group-hover:underline cursor-pointer">{order.orderId}</span>
                    </td>
                    <td className="px-6 py-4 border-b border-border">
                      <p className="font-bold">{order.customer.name}</p>
                      <p className="text-[10px] text-muted">{order.customer.phone}</p>
                    </td>
                    <td className="px-6 py-4 border-b border-border text-muted">
                      {order.shop.name}
                    </td>
                    <td className="px-6 py-4 border-b border-border">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 border-b border-border font-mono">
                      ₦{order.total.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 border-b border-border">
                      <button className="p-2 rounded bg-bg border border-border hover:border-accent hover:text-accent transition-all">
                        👁️
                      </button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center text-muted">
                      No orders found in the system.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar: Active Shops */}
        <div className="space-y-6">
          <div className="glass-card">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              🏪 Registered Shops <span className="bg-accent/20 text-accent text-[10px] px-1.5 py-0.5 rounded">{shops.length}</span>
            </h3>
            <div className="space-y-4">
              {shops.map((shop: any) => (
                <div key={shop.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-card border border-border flex items-center justify-center text-xs group-hover:bg-accent transition-colors">
                      {shop.category === 'Food' ? '🍔' : shop.category === 'Groceries' ? '🛒' : '👕'}
                    </div>
                    <div>
                      <p className="text-xs font-bold">{shop.name}</p>
                      <p className="text-[10px] text-muted">{shop.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                                        <p className="text-[10px] font-bold text-accent-2">Active</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

            <div className="glass-card bg-linear-to-br from-accent/10 to-transparent border-accent/20">
            <h3 className="font-bold mb-2">Production Tip</h3>
            <p className="text-xs text-muted leading-relaxed">
              Use the redundant secondary entries (webhooks) to check for missing orders. All mismatches will be flagged here in real-time.
            </p>
          </div>

          <AgentStream />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, trend, variant }: { title: string, value: string | number, icon: string, trend?: string, variant?: 'success' | 'warn' }) {
  return (
    <div className="glass-card flex flex-col justify-between">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-bg border border-border flex items-center justify-center text-lg">{icon}</div>
        {trend && <span className="text-[10px] font-bold text-accent-2 uppercase">{trend}</span>}
      </div>
      <div>
        <h4 className="text-[10px] uppercase font-bold tracking-widest text-muted">{title}</h4>
        <p className={`text-2xl font-black mt-1 ${variant === 'success' ? 'text-success' : variant === 'warn' ? 'text-warn' : ''}`}>{value}</p>
      </div>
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
    <span className={`badge border ${styles[status] || styles.pending}`}>
      {status}
    </span>
  );
}
