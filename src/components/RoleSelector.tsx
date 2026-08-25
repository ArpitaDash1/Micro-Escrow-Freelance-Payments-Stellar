import React from 'react';
import { UserCheck, Briefcase, Scale, Copy, Check } from 'lucide-react';
import { formatAddress } from '../lib/stellar';

export type UserRole = 'client' | 'freelancer' | 'arbitrator';

interface RoleSelectorProps {
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onFillRecipientAddress: (address: string) => void;
}

export const DEMO_ADDRESSES = {
  client: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
  freelancer: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
  arbitrator: 'GARBITRATOR3J7K8L9M0N1P2Q3R4S5T6U7V8W9X0Y1Z2A3B4C5D6E7F8G',
};

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  activeRole,
  onSelectRole,
  onFillRecipientAddress,
}) => {
  const [copiedRole, setCopiedRole] = React.useState<string | null>(null);

  const handleCopy = (role: string, addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopiedRole(role);
    setTimeout(() => setCopiedRole(null), 1500);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Active Persona & Demo Address Book
        </h4>
        <span className="text-[11px] text-slate-500">Select your active role in the dApp</span>
      </div>

      {/* Role Switcher Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-slate-950/80 rounded-xl border border-slate-800">
        <button
          onClick={() => onSelectRole('client')}
          className={`flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeRole === 'client'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Client</span>
        </button>

        <button
          onClick={() => onSelectRole('freelancer')}
          className={`flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeRole === 'freelancer'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Freelancer</span>
        </button>

        <button
          onClick={() => onSelectRole('arbitrator')}
          className={`flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeRole === 'arbitrator'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Arbitrator</span>
        </button>
      </div>

      {/* Quick Demo Wallet Populator */}
      <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          Quick autofill recipient:{' '}
          <strong className="text-slate-200">
            {activeRole === 'client' ? 'Freelancer Wallet' : 'Client Wallet'}
          </strong>
        </span>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              const targetAddr =
                activeRole === 'client' ? DEMO_ADDRESSES.freelancer : DEMO_ADDRESSES.client;
              onFillRecipientAddress(targetAddr);
            }}
            className="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 text-[11px] font-medium transition-colors"
          >
            Insert {activeRole === 'client' ? 'Freelancer' : 'Client'} Address (
            {formatAddress(
              activeRole === 'client' ? DEMO_ADDRESSES.freelancer : DEMO_ADDRESSES.client,
              3
            )}
            )
          </button>

          <button
            onClick={() =>
              handleCopy(
                activeRole,
                activeRole === 'client' ? DEMO_ADDRESSES.freelancer : DEMO_ADDRESSES.client
              )
            }
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
            title="Copy address"
          >
            {copiedRole === activeRole ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
