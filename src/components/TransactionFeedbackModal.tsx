import React, { useState } from 'react';
import { CheckCircle2, XCircle, ExternalLink, Copy, Check, X, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { AppError } from '../lib/errors';
import { formatAddress } from '../lib/stellar';

export type TxFeedbackData =
  | {
      type: 'success';
      title: string;
      message: string;
      hash: string;
      explorerUrl: string;
      amount?: string;
      recipient?: string;
    }
  | {
      type: 'error';
      error: AppError;
    };

interface TransactionFeedbackModalProps {
  data: TxFeedbackData | null;
  onClose: () => void;
}

export const TransactionFeedbackModal: React.FC<TransactionFeedbackModalProps> = ({
  data,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!data) return null;

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative overflow-hidden">
        {/* Close icon */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {data.type === 'success' ? (
          <div>
            {/* Success Icon */}
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-center text-white">{data.title}</h3>
            <p className="text-xs text-center text-slate-400 mt-1 max-w-sm mx-auto">
              {data.message}
            </p>

            {/* Summary Details */}
            <div className="mt-5 space-y-2.5 bg-slate-950/80 rounded-xl p-4 border border-slate-800 text-xs">
              {data.amount && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Transferred Amount:</span>
                  <span className="font-bold text-white font-mono">{data.amount} XLM</span>
                </div>
              )}

              {data.recipient && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Recipient:</span>
                  <span className="font-mono text-slate-300 font-medium">
                    {formatAddress(data.recipient, 6)}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-slate-400">Transaction Hash:</span>
                <div className="flex items-center space-x-1.5 font-mono text-slate-300">
                  <span>{formatAddress(data.hash, 4)}</span>
                  <button
                    onClick={() => handleCopyHash(data.hash)}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                    title="Copy Transaction Hash"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href={data.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-lg shadow-indigo-600/30 transition-all"
              >
                <span>View on Stellar Expert</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                onClick={onClose}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2.5 px-5 rounded-xl text-xs transition-colors border border-slate-700"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Error Icon */}
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-center text-white">{data.error.title}</h3>
            <p className="text-xs text-center text-rose-300/90 mt-1 max-w-sm mx-auto">
              {data.error.message}
            </p>

            {/* Troubleshooting / Resolution Box */}
            {data.error.resolution && (
              <div className="mt-5 p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
                <span className="font-semibold text-indigo-400 flex items-center space-x-1">
                  <span>Suggested Resolution:</span>
                </span>
                <p className="text-slate-300 leading-relaxed">{data.error.resolution}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex items-center justify-end space-x-3">
              <button
                onClick={onClose}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors border border-slate-700"
              >
                Dismiss & Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
