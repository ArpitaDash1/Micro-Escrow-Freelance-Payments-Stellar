import React, { useState } from 'react';
import { Scale, CheckCircle, RotateCcw, AlertTriangle, ShieldCheck, User, X } from 'lucide-react';
import { EscrowRecord } from '../lib/escrowContract';
import { formatAddress, formatXlm } from '../lib/stellar';

interface DisputePanelProps {
  escrows: EscrowRecord[];
  onResolveDispute: (escrowId: string, winner: 'freelancer' | 'client') => void;
  selectedEscrowToResolve?: EscrowRecord | null;
  onCloseModal?: () => void;
  isProcessing: boolean;
}

export const DisputePanel: React.FC<DisputePanelProps> = ({
  escrows,
  onResolveDispute,
  selectedEscrowToResolve,
  onCloseModal,
  isProcessing,
}) => {
  const [selectedWinner, setSelectedWinner] = useState<'freelancer' | 'client'>('freelancer');
  const disputedEscrows = escrows.filter((e) => e.status === 'Disputed');

  const activeEscrow = selectedEscrowToResolve || (disputedEscrows.length > 0 ? disputedEscrows[0] : null);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
              LEVEL 3 · ARBITRATION
            </span>
            <h3 className="text-base font-bold text-white">Dispute Arbitration Panel</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Independent arbitrator court to resolve escrow impasses and update on-chain reputation
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
          <Scale className="w-4 h-4" />
        </div>
      </div>

      {disputedEscrows.length === 0 ? (
        <div className="text-center py-10 px-4 bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
          <ShieldCheck className="w-10 h-10 text-emerald-400/60 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-slate-300">No Open Disputes</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            All active escrows are proceeding smoothly. Any contract that triggers a dispute will appear here for arbitration.
          </p>
        </div>
      ) : activeEscrow ? (
        <div className="bg-slate-950/80 rounded-xl p-5 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
              Dispute: {activeEscrow.id}
            </span>
            <span className="text-xs font-bold text-emerald-400 font-mono">
              {formatXlm(activeEscrow.amount)} XLM at stake
            </span>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">{activeEscrow.title}</h4>
            <p className="text-xs text-slate-400 mt-1">{activeEscrow.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-800">
            <div>
              <span className="text-slate-500 block">Client Address:</span>
              <span className="font-mono text-slate-300">{formatAddress(activeEscrow.client, 4)}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Freelancer Address:</span>
              <span className="font-mono text-slate-300">{formatAddress(activeEscrow.freelancer, 4)}</span>
            </div>
          </div>

          {/* Arbitrator Ruling Decision */}
          <div className="pt-3 border-t border-slate-800 space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              Select Ruling & Fund Distribution:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedWinner('freelancer')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedWinner === 'freelancer'
                    ? 'border-emerald-500 bg-emerald-500/10 shadow-md'
                    : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-white">Award to Freelancer</span>
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Releases {activeEscrow.amount} XLM to freelancer & updates reputation (Completed +1).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedWinner('client')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedWinner === 'client'
                    ? 'border-purple-500 bg-purple-500/10 shadow-md'
                    : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-white">Refund to Client</span>
                  <RotateCcw className="w-4 h-4 text-purple-400" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Returns {activeEscrow.amount} XLM to client & logs dispute outcome on-chain.
                </p>
              </button>
            </div>

            <button
              onClick={() => onResolveDispute(activeEscrow.id, selectedWinner)}
              disabled={isProcessing}
              className="w-full mt-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-purple-600/30 transition-all"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Scale className="w-4 h-4" />
                  <span>
                    Execute Arbitrator Ruling (
                    {selectedWinner === 'freelancer' ? 'Release to Freelancer' : 'Refund to Client'})
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
