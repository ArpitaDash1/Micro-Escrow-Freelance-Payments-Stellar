import React from 'react';
import {
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  DollarSign,
  User,
  Shield,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { EscrowRecord, EscrowStatus } from '../lib/escrowContract';
import { formatAddress, formatXlm, STELLAR_CONFIG } from '../lib/stellar';
import { UserRole } from './RoleSelector';

interface EscrowStatusCardProps {
  escrow: EscrowRecord;
  connectedAddress: string | null;
  activeRole: UserRole;
  onFundEscrow: (id: string) => void;
  onReleaseFunds: (id: string) => void;
  onRaiseDispute: (id: string) => void;
  onOpenArbitration: (escrow: EscrowRecord) => void;
  isProcessingAction: boolean;
}

export const EscrowStatusCard: React.FC<EscrowStatusCardProps> = ({
  escrow,
  connectedAddress,
  activeRole,
  onFundEscrow,
  onReleaseFunds,
  onRaiseDispute,
  onOpenArbitration,
  isProcessingAction,
}) => {
  const getStatusBadge = (status: EscrowStatus) => {
    switch (status) {
      case 'Created':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>Created (Awaiting Deposit)</span>
          </span>
        );
      case 'Pending':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center space-x-1">
            <Lock className="w-3 h-3" />
            <span>Pending (Funds Locked)</span>
          </span>
        );
      case 'Released':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
            <CheckCircle className="w-3 h-3" />
            <span>Released (Paid)</span>
          </span>
        );
      case 'Disputed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center space-x-1">
            <AlertTriangle className="w-3 h-3" />
            <span>Disputed (In Arbitration)</span>
          </span>
        );
      case 'Refunded':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center space-x-1">
            <Unlock className="w-3 h-3" />
            <span>Refunded to Client</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 hover:border-slate-700/80 transition-all">
      {/* Top row: ID, Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              {escrow.id}
            </span>
            <h4 className="text-sm font-bold text-white">{escrow.title}</h4>
          </div>
          {escrow.description && (
            <p className="text-xs text-slate-400 mt-1">{escrow.description}</p>
          )}
        </div>
        <div>{getStatusBadge(escrow.status)}</div>
      </div>

      {/* Addresses & Amount Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/60 rounded-xl p-3.5 border border-slate-800/80 text-xs">
        <div>
          <span className="text-slate-500 block">Client:</span>
          <span className="font-mono text-slate-300 font-medium">{formatAddress(escrow.client, 4)}</span>
        </div>
        <div>
          <span className="text-slate-500 block">Freelancer:</span>
          <span className="font-mono text-slate-300 font-medium">{formatAddress(escrow.freelancer, 4)}</span>
        </div>
        <div>
          <span className="text-slate-500 block">Locked Value:</span>
          <span className="font-mono text-emerald-400 font-bold">{formatXlm(escrow.amount)} XLM</span>
        </div>
      </div>

      {/* Contract Actions Bar */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-xs text-slate-400">
          {escrow.txHash && (
            <a
              href={`${STELLAR_CONFIG.explorerBaseUrl}/tx/${escrow.txHash}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 font-mono"
            >
              <span>Tx: {formatAddress(escrow.txHash, 3)}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Action Buttons based on lifecycle status */}
        <div className="flex flex-wrap items-center gap-2">
          {escrow.status === 'Created' && (
            <button
              onClick={() => onFundEscrow(escrow.id)}
              disabled={isProcessingAction}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3.5 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 shadow transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Deposit {escrow.amount} XLM</span>
            </button>
          )}

          {escrow.status === 'Pending' && (
            <>
              <button
                onClick={() => onReleaseFunds(escrow.id)}
                disabled={isProcessingAction}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3.5 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 shadow transition-all"
                title="Client approves deliverables and releases payment"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Approve & Release Funds</span>
              </button>

              <button
                onClick={() => onRaiseDispute(escrow.id)}
                disabled={isProcessingAction}
                className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 transition-all"
                title="Escalate to arbitration"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Raise Dispute</span>
              </button>
            </>
          )}

          {escrow.status === 'Disputed' && (
            <button
              onClick={() => onOpenArbitration(escrow)}
              className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-3.5 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 shadow transition-all"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Arbitrate Dispute</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
