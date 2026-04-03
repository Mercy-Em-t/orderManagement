import { Metadata } from 'next';
import Link from 'next/link';
import ProvisionForm from './provision-form';
import { getTenantDashboardStats } from '@/app/actions/super';

export const metadata: Metadata = {
  title: 'Super Admin | Master Control',
};

export const dynamic = 'force-dynamic';

export default async function SuperAdminPage() {
  const { systems, activeSystemsCount, totalOrdersProcessed } = await getTenantDashboardStats();

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* ── HEADER ── */}
      <header className="sticky top-0 w-full z-50 border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20">
              <span className="text-xl">🪐</span>
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-white/90">SaaS Orchestrator</h1>
              <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mt-0.5">Level 4 Clearance</p>
            </div>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/admin" className="text-white/40 hover:text-white transition-colors">Tenant Admin</Link>
            <Link href="/docs" className="text-white/40 hover:text-white transition-colors">Integration API</Link>
          </nav>
        </div>
      </header>

      {/* ── METRICS HUD ── */}
      <div className="border-b border-white/5 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-black/50">
              <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-xl font-bold">
                {systems.length}
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-white/40">Total Registrations</p>
                <p className="text-2xl font-black">{activeSystemsCount} <span className="text-sm font-medium text-white/30">Active</span></p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-black/50">
              <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 text-xl font-bold">
                {totalOrdersProcessed}
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-white/40">Global Volume</p>
                <p className="text-2xl font-black">{totalOrdersProcessed.toLocaleString()} <span className="text-sm font-medium text-white/30">Orders</span></p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-black/50">
              <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-400 text-xl font-bold">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-white/40">Network Status</p>
                <p className="text-xl font-black text-green-400">Stable</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left Column: Registered Tenants List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Live Environments</h2>
              <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-white/50">
                Sorted by latest
              </div>
            </div>

            <div className="space-y-4">
              {systems.map((sys: any) => (
                <div key={sys.id} className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-white/10 transition-colors">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <div className={`w-2 h-2 rounded-full ${sys.active ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-red-400'}`} />
                      <h3 className="font-bold text-lg">{sys.name}</h3>
                    </div>
                    <p className="text-xs text-white/40 font-mono pl-5">{sys.domain}</p>
                  </div>
                  
                  <div className="flex items-center gap-6 shrink-0 bg-black/40 px-4 py-2 rounded-xl border border-white/5">
                    <div className="text-center">
                      <p className="text-[10px] text-white/30 uppercase font-bold tracking-wider mb-0.5">Shops</p>
                      <p className="font-mono font-bold">{sys._count.shops}</p>
                    </div>
                    <div className="w-[1px] h-8 bg-white/10" />
                    <div className="text-center">
                      <p className="text-[10px] text-white/30 uppercase font-bold tracking-wider mb-0.5">Orders</p>
                      <p className="font-mono font-bold">{sys._count.orders}</p>
                    </div>
                    <div className="text-right ml-4">
                      <button className="text-[10px] px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-white/60 font-medium transition-colors">
                        Manage
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {systems.length === 0 && (
                <div className="p-12 border border-dashed border-white/10 rounded-3xl text-center text-white/30">
                  <p>No systems provisioned yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Provisioning Form */}
          <div className="lg:col-span-1">
            <ProvisionForm />
          </div>

        </div>
      </main>
    </div>
  );
}
