import { getAgentLogs } from '@/app/actions/queries';

export default async function AgentStream() {
  const logs = await getAgentLogs();

  return (
    <div className="glass-card mt-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="text-cyan-400">🤖</span> Agent Activity Stream
        </h3>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Watching</span>
        </div>
      </div>

      <div className="space-y-4">
        {logs.map((log: any) => (
          <div key={log.id} className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex gap-4 items-start hover:border-cyan-500/20 transition-colors">
            <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0 border border-cyan-500/20">
              ⚡
            </div>
            <div>
              <div className="flex items-baseline justify-between w-full gap-4 mb-1">
                <p className="text-sm font-medium text-white/90">{log.notes}</p>
                <p className="text-[10px] text-white/40 font-mono shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </p>
              </div>
              <p className="text-xs text-white/50">
                Order <span className="font-mono text-cyan-400">{log.order?.orderId}</span> • Customer: {log.order?.customer?.name}
              </p>
            </div>
          </div>
        ))}

        {logs.length === 0 && (
          <div className="p-8 text-center border border-white/5 border-dashed rounded-xl">
            <p className="text-sm text-white/40">The Agent is standing by for new orders.</p>
          </div>
        )}
      </div>
    </div>
  );
}
