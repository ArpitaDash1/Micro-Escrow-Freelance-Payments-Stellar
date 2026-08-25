import React from 'react';
import { Wallet, ShieldCheck, RefreshCw, ExternalLink, LogOut, ChevronDown } from 'lucide-react';
import { formatAddress, STELLAR_CONFIG } from '../lib/stellar';
import { SupportedWalletType } from '../lib/wallet';

interface NavbarProps {
  connectedAddress: string | null;
  walletType: SupportedWalletType | null;
  onOpenConnectModal: () => void;
  onDisconnect: () => void;
  isConnecting: boolean;
  onRefreshBalance: () => void;
  isRefreshingBalance: boolean;
  activeTab: 'l1' | 'l2' | 'l3' | 'activity';
  setActiveTab: (tab: 'l1' | 'l2' | 'l3' | 'activity') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  connectedAddress,
  walletType,
  onOpenConnectModal,
  onDisconnect,
  isConnecting,
  onRefreshBalance,
  isRefreshingBalance,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0B0F19]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  Stellar Escrow
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Testnet
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Freelance Micropayments & Trustless Escrow</p>
            </div>
          </div>

          {/* Navigation Tabs for Bounty Levels */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('l1')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'l1'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              L1 · Direct Pay
            </button>
            <button
              onClick={() => setActiveTab('l2')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'l2'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              L2 · Escrow Contract
            </button>
            <button
              onClick={() => setActiveTab('l3')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'l3'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              L3 · Arbitration & Reputation
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'activity'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Activity
            </button>
          </nav>

          {/* Wallet Actions */}
          <div className="flex items-center space-x-3">
            {connectedAddress ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={onRefreshBalance}
                  disabled={isRefreshingBalance}
                  title="Refresh Balance"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshingBalance ? 'animate-spin text-indigo-400' : ''}`} />
                </button>

                <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="font-mono text-slate-200">{formatAddress(connectedAddress, 4)}</span>
                  <a
                    href={`${STELLAR_CONFIG.explorerBaseUrl}/account/${connectedAddress}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-indigo-400 transition-colors"
                    title="View on Stellar Expert"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <button
                  onClick={onDisconnect}
                  title="Disconnect Wallet"
                  className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenConnectModal}
                disabled={isConnecting}
                className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-600/30"
              >
                <Wallet className="w-4 h-4" />
                <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Sub-Navigation */}
        <div className="md:hidden flex space-x-1 py-2 overflow-x-auto border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab('l1')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'l1' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            L1 · Direct Pay
          </button>
          <button
            onClick={() => setActiveTab('l2')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'l2' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            L2 · Escrow Contract
          </button>
          <button
            onClick={() => setActiveTab('l3')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'l3' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            L3 · Arbitration
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === 'activity' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            Activity
          </button>
        </div>
      </div>
    </header>
  );
};
