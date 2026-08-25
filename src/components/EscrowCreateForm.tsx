import React, { useState } from 'react';
import { PlusCircle, ShieldCheck, ArrowRight, AlertCircle, Info } from 'lucide-react';
import { EscrowRecord } from '../lib/escrowContract';
import { DEMO_ADDRESSES } from './RoleSelector';

interface EscrowCreateFormProps {
  connectedAddress: string | null;
  onCreateEscrow: (escrow: EscrowRecord) => void;
}

export const EscrowCreateForm: React.FC<EscrowCreateFormProps> = ({
  connectedAddress,
  onCreateEscrow,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [freelancer, setFreelancer] = useState(DEMO_ADDRESSES.freelancer);
  const [arbitrator, setArbitrator] = useState(DEMO_ADDRESSES.arbitrator);
  const [amount, setAmount] = useState('150');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!connectedAddress) {
      setError('Please connect your wallet first.');
      return;
    }

    if (!title.trim() || !freelancer.trim() || !amount.trim()) {
      setError('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const newEscrow: EscrowRecord = {
        id: `ESC-${Math.floor(100 + Math.random() * 900)}`,
        title: title.trim(),
        description: description.trim(),
        client: connectedAddress,
        freelancer: freelancer.trim(),
        arbitrator: arbitrator.trim(),
        amount: amount.trim(),
        status: 'Created',
        createdAt: Date.now(),
      };

      onCreateEscrow(newEscrow);
      setIsSubmitting(false);
      setTitle('');
      setDescription('');
    }, 600);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              LEVEL 2 · SOROBAN ESCROW
            </span>
            <h3 className="text-base font-bold text-white">Create Escrow Contract</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Lock funds in a Soroban smart contract with release and dispute conditions
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
          <PlusCircle className="w-4 h-4" />
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Project Milestone Title</label>
          <input
            type="text"
            placeholder="e.g. Backend Soroban API & Test Suite"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Milestone Description</label>
          <textarea
            rows={2}
            placeholder="Describe deliverables and acceptance criteria..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Freelancer Address (G...)</label>
            <input
              type="text"
              value={freelancer}
              onChange={(e) => setFreelancer(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Escrow Amount (XLM)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Designated Arbitrator Address (Level 3)
          </label>
          <input
            type="text"
            value={arbitrator}
            onChange={(e) => setArbitrator(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800 text-xs text-slate-400 flex items-center space-x-2">
          <Info className="w-4 h-4 text-indigo-400 flex-shrink-0" />
          <span>Creates an immutable Escrow Record on the Soroban smart contract. Client funds next.</span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !connectedAddress}
          className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all shadow-md shadow-indigo-600/30 flex items-center justify-center space-x-2"
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Initialize Soroban Escrow ({amount} XLM)</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
