import React from 'react';
import { Award, Trophy, ThumbsDown, CheckCircle2, Shield } from 'lucide-react';
import { ReputationRecord } from '../lib/escrowContract';
import { formatAddress } from '../lib/stellar';

interface ReputationCardProps {
  reputationData: Record<string, ReputationRecord>;
  connectedAddress: string | null;
}

export const ReputationCard: React.FC<ReputationCardProps> = ({
  reputationData,
  connectedAddress,
}) => {
  const records = Object.values(reputationData);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              LEVEL 3 · ON-CHAIN REPUTATION
            </span>
            <h3 className="text-base font-bold text-white">Reputation Ledger</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Updated autonomously via Soroban inter-contract calls upon escrow settlement
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
          <Award className="w-4 h-4" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {records.map((rep) => {
          const isUser = rep.address === connectedAddress;
          return (
            <div
              key={rep.address}
              className={`p-4 rounded-xl border transition-all ${
                isUser
                  ? 'border-indigo-500/80 bg-indigo-500/5 shadow-md shadow-indigo-500/5'
                  : 'border-slate-800 bg-slate-950/60'
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800/80">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-semibold text-white">
                    {formatAddress(rep.address, 4)}
                  </span>
                  {isUser && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">
                      You
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-indigo-400 font-mono">
                  {rep.totalVolumeXlm} XLM Vol
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-slate-900/80 rounded-lg p-2 border border-slate-800">
                  <div className="flex items-center justify-center space-x-1 text-emerald-400 mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span className="font-bold">{rep.completedJobs}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Completed</span>
                </div>

                <div className="bg-slate-900/80 rounded-lg p-2 border border-slate-800">
                  <div className="flex items-center justify-center space-x-1 text-amber-400 mb-0.5">
                    <Trophy className="w-3.5 h-3.5" />
                    <span className="font-bold">{rep.disputesWon}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Won</span>
                </div>

                <div className="bg-slate-900/80 rounded-lg p-2 border border-slate-800">
                  <div className="flex items-center justify-center space-x-1 text-rose-400 mb-0.5">
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span className="font-bold">{rep.disputesLost}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Lost</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
