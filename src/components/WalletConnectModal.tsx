import React from 'react';
import { X, CheckCircle, ExternalLink, AlertCircle } from 'lucide-react';
import { SUPPORTED_WALLETS, SupportedWalletType } from '../lib/wallet';

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectWallet: (walletType: SupportedWalletType) => void;
  isConnecting: boolean;
  selectedWallet: SupportedWalletType | null;
  errorMessage: string | null;
}

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({
  isOpen,
  onClose,
  onSelectWallet,
  isConnecting,
  selectedWallet,
  errorMessage,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white">Connect Stellar Wallet</h3>
            <p className="text-xs text-slate-400">Select your preferred Stellar Testnet wallet</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert if any */}
        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">Connection Error: </span>
              {errorMessage}
            </div>
          </div>
        )}

        {/* Wallet Options List */}
        <div className="mt-4 space-y-2.5">
          {SUPPORTED_WALLETS.map((wallet) => {
            const isCurrentSelected = isConnecting && selectedWallet === wallet.id;
            return (
              <button
                key={wallet.id}
                onClick={() => onSelectWallet(wallet.id)}
                disabled={isConnecting}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
                  isCurrentSelected
                    ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10'
                    : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl border border-slate-700">
                    {wallet.icon}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-sm text-white">{wallet.name}</span>
                      {wallet.id === 'freighter' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1">{wallet.description}</p>
                  </div>
                </div>

                {isCurrentSelected ? (
                  <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <CheckCircle className="w-5 h-5 text-slate-600 group-hover:text-slate-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>Need Freighter Wallet?</span>
          <a
            href="https://www.freighter.app/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 font-medium"
          >
            <span>Install Extension</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
