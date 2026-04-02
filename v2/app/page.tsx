import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-12">
      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <h1 className="text-6xl font-black tracking-tighter text-gradient leading-tight">
          One System.<br />Multi-Shop Operations.
        </h1>
        <p className="text-muted text-lg max-w-xl mx-auto leading-relaxed font-medium">
          A production-ready hybrid ordering platform with dual-entry verification, standardized status flows, and real-time shop coordination.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
        <PortalCard 
          title="Customer Portal" 
          description="Place orders from multiple shops in one seamless flow." 
          href="/order" 
          icon="🛍️" 
          label="Primary Entry"
        />
        <PortalCard 
          title="Shop Panel" 
          description="Fulfill orders, manage inventory, and update customer status." 
          href="/shop" 
          icon="🏪" 
          label="Operational"
        />
        <PortalCard 
          title="Admin Dashboard" 
          description="Global metrics, verification engine, and system audit logs." 
          href="/admin" 
          icon="🛡️" 
          label="Command Center"
          primary
        />
      </div>

      <div className="pt-10 space-y-4 animate-in fade-in duration-1000 delay-500">
        <Link href="/process-map" className="text-xs font-bold text-muted hover:text-accent flex items-center gap-2 justify-center transition-all group">
          View Interactive Process Map <span className="group-hover:translate-x-1 transition-transform">→</span>
        </Link>
        <div className="flex justify-center gap-6 saturate-0 opacity-50">
           <span className="text-[10px] font-black uppercase tracking-tighter">TypeScript</span>
           <span className="text-[10px] font-black uppercase tracking-tighter">Next.js 16</span>
           <span className="text-[10px] font-black uppercase tracking-tighter">Prisma / Postgres</span>
           <span className="text-[10px] font-black uppercase tracking-tighter">Tailwind CSS</span>
        </div>
      </div>
    </div>
  );
}

function PortalCard({ title, description, href, icon, label, primary }: any) {
  return (
    <Link href={href} className={`glass-card text-left p-8 space-y-4 group relative overflow-hidden transition-all duration-500 hover:-translate-y-2 ${primary ? 'border-accent/40 bg-accent/5' : ''}`}>
      <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl group-hover:scale-125 transition-transform duration-500">{icon}</div>
      <span className="badge bg-bg border border-border text-muted group-hover:border-accent group-hover:text-accent transition-colors">{label}</span>
      <h3 className="text-xl font-bold tracking-tight">{title}</h3>
      <p className="text-xs text-muted leading-relaxed line-clamp-2">{description}</p>
      <div className="flex items-center gap-2 text-xs font-bold text-accent pt-2">
        Enter Portal <span className="group-hover:translate-x-1 transition-transform">→</span>
      </div>
    </Link>
  );
}
