import React from 'react';
import { Coins, Droplet, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatXlm } from '../lib/stellar';
import { AccountBalanceInfo } from '../lib/horizon';

interface BalanceDisplayProps {
  balanceInfo: AccountBalanceInfo | null;
  isLoading: boolean;
  onRefresh: () => void;
  onRequestFaucet: () => void;
  isFundingFaucet: boolean;
  faucetSuccessMsg: string | null;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({
  balanceInfo,
  isLoading,
  onRefresh,
  onRequestFaucet,
  isFundingFaucet,
  faucetSuccessMsg,
}) => {
  const xlmAmount = balanceInfo?.xlm ?? '0.00';
  const isFunded = balanceInfo?.isFunded ?? false;

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800/90 rounded-2xl p-5 shadow-xl relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left Side: Balance Info */}
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Coins className="w-4 h-4 text-indigo-400" />
            <span>Stellar Testnet Balance</span>
          </div>

          <div className="flex items-baseline space-x-2">
            {isLoading ? (
              <div className="h-9 w-36 bg-slate-800 animate-pulse rounded-lg mt-1"></div>
            ) : (
              <>
                <span className="text-3xl font-extrabold text-white tracking-tight font-mono">
                  {formatXlm(xlmAmount)}
                </span>
                <span className="text-sm font-bold text-indigo-400">XLM</span>
              </>
            )}
          </div>

          {!isFunded && !isLoading && (
            <div className="flex items-center space-x-1.5 text-amber-400 text-xs font-medium pt-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Account unfunded on Testnet. Click Friendbot Faucet below to get 10,000 XLM.</span>
            </div>
          )}
        </div>

        {/* Right Side: Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 text-xs font-medium text-slate-200 border border-slate-700/80 transition-all"
            title="Refresh on-chain balance"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={onRequestFaucet}
            disabled={isFundingFaucet}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 active:scale-95 text-xs font-semibold transition-all shadow-sm"
            title="Request 10,000 testnet XLM from Stellar Friendbot"
          >
            <Droplet className={`w-3.5 h-3.5 ${isFundingFaucet ? 'animate-bounce text-indigo-400' : 'text-indigo-400'}`} />
            <span>{isFundingFaucet ? 'Funding 10,000 XLM...' : '+ Friendbot Faucet'}</span>
          </button>
        </div>
      </div>

      {/* Success alert from faucet */}
      {faucetSuccessMsg && (
        <div className="mt-3.5 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center space-x-2 animate-in fade-in duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{faucetSuccessMsg}</span>
        </div>
      )}
    </div>
  );
};
