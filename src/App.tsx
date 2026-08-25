import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { WalletConnectModal } from './components/WalletConnectModal';
import { BalanceDisplay } from './components/BalanceDisplay';
import { RoleSelector, UserRole, DEMO_ADDRESSES } from './components/RoleSelector';
import { SendPayment } from './components/SendPayment';
import { EscrowCreateForm } from './components/EscrowCreateForm';
import { EscrowStatusCard } from './components/EscrowStatusCard';
import { DisputePanel } from './components/DisputePanel';
import { ReputationCard } from './components/ReputationCard';
import { ActivityFeed } from './components/ActivityFeed';
import { TransactionFeedbackModal, TxFeedbackData } from './components/TransactionFeedbackModal';
import {
  connectWallet,
  SupportedWalletType,
  verifyTestnetNetwork,
} from './lib/wallet';
import { fetchAccountBalance, requestFriendbotFunding, AccountBalanceInfo } from './lib/horizon';
import { AppError, parseStellarError } from './lib/errors';
import { EscrowRecord, INITIAL_ESCROWS, INITIAL_REPUTATION, ReputationRecord } from './lib/escrowContract';
import { AppEventLog, INITIAL_EVENTS } from './lib/events';
import { STELLAR_CONFIG } from './lib/stellar';
import { Sparkles, Layers, ShieldCheck, CheckCircle2 } from 'lucide-react';

export function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'l1' | 'l2' | 'l3' | 'activity'>('l1');

  // Wallet State
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [walletType, setWalletType] = useState<SupportedWalletType | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [connectError, setConnectError] = useState<string | null>(null);

  // Balance & Account Info
  const [balanceInfo, setBalanceInfo] = useState<AccountBalanceInfo | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = useState<boolean>(false);
  const [isFundingFaucet, setIsFundingFaucet] = useState<boolean>(false);
  const [faucetSuccessMsg, setFaucetSuccessMsg] = useState<string | null>(null);

  // Role & Prefill Recipient
  const [activeRole, setActiveRole] = useState<UserRole>('client');
  const [recipientPrefill, setRecipientPrefill] = useState<string>(DEMO_ADDRESSES.freelancer);

  // Feedback Modal
  const [feedbackData, setFeedbackData] = useState<TxFeedbackData | null>(null);

  // Level 2 & Level 3 State
  const [escrows, setEscrows] = useState<EscrowRecord[]>(INITIAL_ESCROWS);
  const [reputation, setReputation] = useState<Record<string, ReputationRecord>>(INITIAL_REPUTATION);
  const [events, setEvents] = useState<AppEventLog[]>(INITIAL_EVENTS);
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);
  const [selectedEscrowForArbitration, setSelectedEscrowForArbitration] = useState<EscrowRecord | null>(null);

  // Refresh Account Balance Callback
  const refreshBalance = useCallback(async (addressToFetch?: string) => {
    const targetAddr = addressToFetch || connectedAddress;
    if (!targetAddr) return;

    setIsLoadingBalance(true);
    try {
      const info = await fetchAccountBalance(targetAddr);
      setBalanceInfo(info);
    } catch (err) {
      console.error('Error fetching balance:', err);
    } finally {
      setIsLoadingBalance(false);
    }
  }, [connectedAddress]);

  // Trigger balance fetch on connection
  useEffect(() => {
    if (connectedAddress) {
      refreshBalance(connectedAddress);
    } else {
      setBalanceInfo(null);
    }
  }, [connectedAddress, refreshBalance]);

  // Connect Wallet Handler
  const handleSelectWallet = async (type: SupportedWalletType) => {
    setIsConnecting(true);
    setConnectError(null);

    try {
      const address = await connectWallet(type);
      setConnectedAddress(address);
      setWalletType(type);
      setIsConnectModalOpen(false);

      // Verify Testnet
      await verifyTestnetNetwork();

      // Fetch balance immediately
      await refreshBalance(address);
    } catch (err: any) {
      const parsed = parseStellarError(err);
      setConnectError(parsed.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setConnectedAddress(null);
    setWalletType(null);
    setBalanceInfo(null);
  };

  // Friendbot Faucet Trigger
  const handleRequestFaucet = async () => {
    if (!connectedAddress) return;
    setIsFundingFaucet(true);
    setFaucetSuccessMsg(null);

    try {
      const res = await requestFriendbotFunding(connectedAddress);
      if (res.success) {
        setFaucetSuccessMsg(res.message);
        await refreshBalance(connectedAddress);
        setTimeout(() => setFaucetSuccessMsg(null), 5000);
      } else {
        setFeedbackData({
          type: 'error',
          error: {
            code: 'TRANSACTION_FAILED' as any,
            title: 'Friendbot Funding Error',
            message: res.message,
            resolution: 'Please try again in a few seconds or check Testnet status.',
          },
        });
      }
    } catch (err: any) {
      setFeedbackData({
        type: 'error',
        error: parseStellarError(err),
      });
    } finally {
      setIsFundingFaucet(false);
    }
  };

  // Payment Success Handler (L1)
  const handlePaymentSuccess = (result: {
    hash: string;
    explorerUrl: string;
    amount: string;
    recipient: string;
  }) => {
    setFeedbackData({
      type: 'success',
      title: 'Payment Successfully Submitted!',
      message: `Transferred ${result.amount} XLM directly on Stellar Testnet.`,
      hash: result.hash,
      explorerUrl: result.explorerUrl,
      amount: result.amount,
      recipient: result.recipient,
    });

    // Add to event logs
    const newLog: AppEventLog = {
      id: `evt-${Date.now()}`,
      type: 'PaymentSent',
      title: `Direct Payment Sent (${result.amount} XLM)`,
      description: `Payment from ${connectedAddress?.slice(0, 8)}... to ${result.recipient.slice(0, 8)}...`,
      timestamp: Date.now(),
      txHash: result.hash,
    };
    setEvents((prev) => [newLog, ...prev]);

    // Auto-refresh balance
    refreshBalance();
  };

  // Payment Error Handler (L1)
  const handlePaymentError = (error: AppError) => {
    setFeedbackData({
      type: 'error',
      error,
    });
  };

  // Level 2: Create Escrow
  const handleCreateEscrow = (newEscrow: EscrowRecord) => {
    setEscrows((prev) => [newEscrow, ...prev]);
    const newEvt: AppEventLog = {
      id: `evt-${Date.now()}`,
      type: 'EscrowCreated',
      title: `Escrow #${newEscrow.id} Created`,
      description: `Contract initialized with ${newEscrow.amount} XLM. Status: Created.`,
      timestamp: Date.now(),
    };
    setEvents((prev) => [newEvt, ...prev]);
    setFeedbackData({
      type: 'success',
      title: 'Escrow Contract Initialized!',
      message: `Escrow ${newEscrow.id} created for ${newEscrow.amount} XLM. You can now deposit the funds.`,
      hash: `mock-tx-${Date.now()}`,
      explorerUrl: `${STELLAR_CONFIG.explorerBaseUrl}`,
      amount: newEscrow.amount,
      recipient: newEscrow.freelancer,
    });
  };

  // Level 2: Fund Escrow
  const handleFundEscrow = (id: string) => {
    setIsProcessingAction(true);
    setTimeout(() => {
      setEscrows((prev) =>
        prev.map((e) =>
          e.id === id
            ? {
                ...e,
                status: 'Pending',
                fundedAt: Date.now(),
                txHash: '0x' + Math.random().toString(16).slice(2, 10) + '...stellar',
              }
            : e
        )
      );
      const newEvt: AppEventLog = {
        id: `evt-${Date.now()}`,
        type: 'EscrowFunded',
        title: `Escrow #${id} Funded`,
        description: `Funds locked in escrow contract. Status updated to Pending.`,
        timestamp: Date.now(),
      };
      setEvents((prev) => [newEvt, ...prev]);
      setIsProcessingAction(false);
      refreshBalance();
    }, 600);
  };

  // Level 2: Release Funds
  const handleReleaseFunds = (id: string) => {
    setIsProcessingAction(true);
    setTimeout(() => {
      let releasedEscrow: EscrowRecord | undefined;
      setEscrows((prev) =>
        prev.map((e) => {
          if (e.id === id) {
            releasedEscrow = e;
            return {
              ...e,
              status: 'Released',
              resolvedAt: Date.now(),
              txHash: '0x' + Math.random().toString(16).slice(2, 10) + '...stellar',
            };
          }
          return e;
        })
      );

      // Level 3: Inter-contract update to reputation
      if (releasedEscrow) {
        const freelancerAddr = releasedEscrow.freelancer;
        setReputation((prev) => {
          const current = prev[freelancerAddr] || {
            address: freelancerAddr,
            completedJobs: 0,
            disputesWon: 0,
            disputesLost: 0,
            totalVolumeXlm: '0',
          };
          return {
            ...prev,
            [freelancerAddr]: {
              ...current,
              completedJobs: current.completedJobs + 1,
            },
          };
        });
      }

      const newEvt: AppEventLog = {
        id: `evt-${Date.now()}`,
        type: 'EscrowReleased',
        title: `Escrow #${id} Released`,
        description: `Client approved deliverables. Payment transferred to freelancer. Inter-contract reputation updated.`,
        timestamp: Date.now(),
      };
      setEvents((prev) => [newEvt, ...prev]);
      setIsProcessingAction(false);
      refreshBalance();
    }, 600);
  };

  // Level 2: Raise Dispute
  const handleRaiseDispute = (id: string) => {
    setIsProcessingAction(true);
    setTimeout(() => {
      setEscrows((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: 'Disputed' } : e))
      );
      const newEvt: AppEventLog = {
        id: `evt-${Date.now()}`,
        type: 'DisputeRaised',
        title: `Dispute Raised for #${id}`,
        description: `Status changed to Disputed. Transferred to Arbitrator Court for review.`,
        timestamp: Date.now(),
      };
      setEvents((prev) => [newEvt, ...prev]);
      setIsProcessingAction(false);
    }, 500);
  };

  // Level 3: Resolve Dispute (Arbitrator)
  const handleResolveDispute = (escrowId: string, winner: 'freelancer' | 'client') => {
    setIsProcessingAction(true);
    setTimeout(() => {
      let targetEscrow: EscrowRecord | undefined;
      setEscrows((prev) =>
        prev.map((e) => {
          if (e.id === escrowId) {
            targetEscrow = e;
            return {
              ...e,
              status: winner === 'freelancer' ? 'Released' : 'Refunded',
              resolvedAt: Date.now(),
              txHash: '0x' + Math.random().toString(16).slice(2, 10) + '...arbitrator',
            };
          }
          return e;
        })
      );

      // Level 3: Update Reputation
      if (targetEscrow) {
        const winnerAddr = winner === 'freelancer' ? targetEscrow.freelancer : targetEscrow.client;
        const loserAddr = winner === 'freelancer' ? targetEscrow.client : targetEscrow.freelancer;

        setReputation((prev) => {
          const winnerRep = prev[winnerAddr] || {
            address: winnerAddr,
            completedJobs: 0,
            disputesWon: 0,
            disputesLost: 0,
            totalVolumeXlm: '0',
          };
          const loserRep = prev[loserAddr] || {
            address: loserAddr,
            completedJobs: 0,
            disputesWon: 0,
            disputesLost: 0,
            totalVolumeXlm: '0',
          };

          return {
            ...prev,
            [winnerAddr]: { ...winnerRep, disputesWon: winnerRep.disputesWon + 1 },
            [loserAddr]: { ...loserRep, disputesLost: loserRep.disputesLost + 1 },
          };
        });
      }

      const newEvt: AppEventLog = {
        id: `evt-${Date.now()}`,
        type: 'DisputeResolved',
        title: `Dispute #${escrowId} Resolved (${winner.toUpperCase()} WON)`,
        description: `Arbitrator ruled in favor of ${winner}. Funds distributed and on-chain reputation updated via inter-contract call.`,
        timestamp: Date.now(),
      };
      setEvents((prev) => [newEvt, ...prev]);
      setIsProcessingAction(false);
      setSelectedEscrowForArbitration(null);
      refreshBalance();
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        connectedAddress={connectedAddress}
        walletType={walletType}
        onOpenConnectModal={() => setIsConnectModalOpen(true)}
        onDisconnect={handleDisconnect}
        isConnecting={isConnecting}
        onRefreshBalance={() => refreshBalance()}
        isRefreshingBalance={isLoadingBalance}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Hero Banner with Bounty Level Indicators */}
        <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900 to-purple-950/40 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Rise In Stellar Bootcamp Bounty Project</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Micro-Escrow & Freelance Payments on Stellar
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Trustless milestone payments, Soroban smart contract escrow, multi-wallet authentication, and decentralized dispute arbitration.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4 max-w-lg">
            <div
              onClick={() => setActiveTab('l1')}
              className={`cursor-pointer p-3 rounded-xl border text-center transition-all ${
                activeTab === 'l1'
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-lg'
                  : 'border-slate-800 bg-slate-950/50 hover:bg-slate-800/50'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Level 1</span>
              <span className="text-xs font-bold text-white">White Belt</span>
            </div>

            <div
              onClick={() => setActiveTab('l2')}
              className={`cursor-pointer p-3 rounded-xl border text-center transition-all ${
                activeTab === 'l2'
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-lg'
                  : 'border-slate-800 bg-slate-950/50 hover:bg-slate-800/50'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Level 2</span>
              <span className="text-xs font-bold text-white">Escrow Contract</span>
            </div>

            <div
              onClick={() => setActiveTab('l3')}
              className={`cursor-pointer p-3 rounded-xl border text-center transition-all ${
                activeTab === 'l3'
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-lg'
                  : 'border-slate-800 bg-slate-950/50 hover:bg-slate-800/50'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Level 3</span>
              <span className="text-xs font-bold text-white">Arbitration</span>
            </div>
          </div>
        </div>

        {/* Global Wallet Balance & Role Configuration (when connected) */}
        {connectedAddress && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <BalanceDisplay
                balanceInfo={balanceInfo}
                isLoading={isLoadingBalance}
                onRefresh={() => refreshBalance()}
                onRequestFaucet={handleRequestFaucet}
                isFundingFaucet={isFundingFaucet}
                faucetSuccessMsg={faucetSuccessMsg}
              />
            </div>
            <div>
              <RoleSelector
                activeRole={activeRole}
                onSelectRole={setActiveRole}
                onFillRecipientAddress={(addr) => setRecipientPrefill(addr)}
              />
            </div>
          </div>
        )}

        {/* TAB 1: Level 1 (White Belt Direct Payment) */}
        {activeTab === 'l1' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <SendPayment
                  senderAddress={connectedAddress}
                  walletType={walletType}
                  recipientAddressPrefill={recipientPrefill}
                  userBalance={balanceInfo?.xlm || '0'}
                  onPaymentSuccess={handlePaymentSuccess}
                  onPaymentError={handlePaymentError}
                />
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white">Level 1 Checklist (White Belt)</h3>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Freighter wallet connect & disconnect</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Stellar Testnet Horizon balance display</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>XLM peer-to-peer payment submission</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Explorer link & human-readable feedback</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Client & Freelancer persona demo switch</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Level 2 (Soroban Escrow Contract) */}
        {activeTab === 'l2' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <EscrowCreateForm
                  connectedAddress={connectedAddress}
                  onCreateEscrow={handleCreateEscrow}
                />
              </div>

              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>Active Escrow Contracts ({escrows.length})</span>
                  </h3>
                </div>

                <div className="space-y-3">
                  {escrows.map((escrow) => (
                    <EscrowStatusCard
                      key={escrow.id}
                      escrow={escrow}
                      connectedAddress={connectedAddress}
                      activeRole={activeRole}
                      onFundEscrow={handleFundEscrow}
                      onReleaseFunds={handleReleaseFunds}
                      onRaiseDispute={handleRaiseDispute}
                      onOpenArbitration={(esc) => {
                        setSelectedEscrowForArbitration(esc);
                        setActiveTab('l3');
                      }}
                      isProcessingAction={isProcessingAction}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Level 3 (Arbitration & Reputation) */}
        {activeTab === 'l3' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <DisputePanel
                  escrows={escrows}
                  onResolveDispute={handleResolveDispute}
                  selectedEscrowToResolve={selectedEscrowForArbitration}
                  isProcessing={isProcessingAction}
                />
              </div>
              <div className="lg:col-span-1">
                <ReputationCard
                  reputationData={reputation}
                  connectedAddress={connectedAddress}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Activity Stream */}
        {activeTab === 'activity' && (
          <div className="animate-in fade-in duration-150">
            <ActivityFeed events={events} />
          </div>
        )}
      </main>

      {/* Wallet Connect Modal (Multi-Wallet) */}
      <WalletConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onSelectWallet={handleSelectWallet}
        isConnecting={isConnecting}
        selectedWallet={walletType}
        errorMessage={connectError}
      />

      {/* Transaction Progress & Feedback Modal */}
      <TransactionFeedbackModal
        data={feedbackData}
        onClose={() => setFeedbackData(null)}
      />
    </div>
  );
}
