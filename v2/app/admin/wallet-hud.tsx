'use client';

import { useState } from 'react';
import { borrowNow, topupTokens } from '@/app/actions/wallet';

export default function WalletHUD({ wallet }: { wallet: any }) {
  const [loading, setLoading] = useState(false);

  const handleBorrow = async () => {
    setLoading(true);
    try {
      await borrowNow();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTopup = async () => {
    setLoading(true);
    try {
        // Mocking a topup of 50 tokens
      await topupTokens(50);
      alert("Successfully purchased 50 Tokens!");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isOutOfTokens = wallet.balance === 0 && !wallet.hasActiveLoan;

  return (
    <div className={`glass-card mb-8 overflow-hidden relative transition-all duration-500 ${wallet.hasActiveLoan ? 'border-orange-500/30' : 'border-border'}`}>
      
      {/* Background Glow */}
      <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] rounded-full pointer-events-none ${wallet.hasActiveLoan ? 'bg-orange-500/10' : 'bg-cyan-500/10'}`} />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        
        {/* Left: Balance Info */}
        <div className="flex items-center gap-6">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-black/20 ${wallet.hasActiveLoan ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/20'}`}>
            🪙
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1">System Wallet</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-black">{wallet.balance}</h3>
              <span className="text-xs text-muted font-medium">Available Tokens</span>
            </div>
          </div>
        </div>

        {/* Center: Okoa Status if applicable */}
        <div className="flex-1 w-full md:w-auto px-6 py-4 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-bold text-muted uppercase">Credit Facility</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${wallet.hasActiveLoan ? 'bg-orange-500/10 text-orange-400' : 'bg-green-500/10 text-green-400'}`}>
              {wallet.hasActiveLoan ? 'Okoa Active' : 'Credit Eligible'}
            </span>
          </div>
          
          <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
             <div 
               className={`h-full transition-all duration-1000 ${wallet.hasActiveLoan ? 'bg-orange-500' : 'bg-green-500'}`} 
               style={{ width: `${(Math.max(0, wallet.creditLimit - wallet.outstandingLoan) / wallet.creditLimit) * 100}%` }}
             />
          </div>
          
          <div className="flex justify-between mt-2 text-[10px] font-mono">
            <span className="text-muted">Usage: {wallet.outstandingLoan}</span>
            <span className="text-muted">Limit: {wallet.creditLimit} tokens</span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {isOutOfTokens ? (
            <button 
              onClick={handleBorrow}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-xs hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Borrow Now (Okoa)'}
            </button>
          ) : (
            <button 
              onClick={handleTopup}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-gray-200 transition-all shadow-lg shadow-white/10 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Top Up API Tokens'}
            </button>
          )}
        </div>

      </div>

      {wallet.hasActiveLoan && (
        <div className="mt-4 px-4 py-2 bg-orange-500/10 border-t border-orange-500/10">
           <p className="text-[10px] text-orange-400 font-bold uppercase tracking-tighter">
             ⚠️ You are currently in debt. Every new order costs 1 borrowed token. Repayment + 2 token fee will be deducted on next top-up.
           </p>
        </div>
      )}
    </div>
  );
}
