'use client';

import { useState } from 'react';
import { provisionTenantSystem } from '@/app/actions/super';

export default function ProvisionForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [shopCategory, setShopCategory] = useState('Food');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    const res = await provisionTenantSystem({ name, domain, shopCategory });
    setResult(res);
    setLoading(false);

    if (res.success) {
      setName('');
      setDomain('');
      setShopCategory('Food');
    }
  };

  return (
    <div className="bg-[#0a0a0a] border border-white/5 shadow-2xl rounded-2xl p-6 relative overflow-hidden">
      
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none" />

      <h3 className="text-xl font-bold text-white mb-2">Deploy New System</h3>
      <p className="text-sm text-white/50 mb-6">Instantly provision a fully isolated database tenant, initial shop, and master API key.</p>

      {result?.success ? (
        <div className="space-y-6">
          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
            <h4 className="text-green-400 font-bold mb-1 flex items-center gap-2">
              <span>✅</span> System Provisioning Complete
            </h4>
            <p className="text-sm text-green-400/80">Domain <span className="font-mono text-white/80">{result.domain}</span> is live.</p>
          </div>

          <div className="p-4 bg-black border border-white/10 rounded-xl relative">
            <p className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-2">Master API Key (Show Once)</p>
            <p className="font-mono text-lg text-white select-all break-all">{result.plaintextKey}</p>
            <p className="text-[10px] text-white/40 mt-2">Copy this key immediately. It is cryptographically hashed in the database and cannot be recovered.</p>
          </div>

          <button 
            type="button" 
            onClick={() => setResult(null)} 
            className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-colors"
          >
            Provision Another
          </button>
        </div>
      ) : (
        <form onSubmit={handleGenerate} className="space-y-4">
          
          {result?.error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              {result.error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Client / Agency Name</label>
            <input 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 placeholder:text-white/20 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
              placeholder="e.g. KFC Operations"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Target Subdomain</label>
            <input 
              required
              value={domain}
              onChange={e => setDomain(e.target.value.toLowerCase())}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 placeholder:text-white/20 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
              placeholder="e.g. kfc.multishop.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Primary Category</label>
            <select
              value={shopCategory}
              onChange={e => setShopCategory(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
            >
              <option value="Food">Food & Restaurants</option>
              <option value="Groceries">Supermarkets & Groceries</option>
              <option value="Fashion">Fashion & Apparel</option>
              <option value="General">General E-Commerce</option>
            </select>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? 'Initializing Infrastructure...' : 'Provision System Environment'}
            {!loading && <span>⚡</span>}
          </button>
        </form>
      )}
    </div>
  );
}
