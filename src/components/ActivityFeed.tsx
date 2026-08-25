import React from 'react';
import { Activity, Radio, ExternalLink, Clock } from 'lucide-react';
import { AppEventLog } from '../lib/events';
import { formatAddress, STELLAR_CONFIG } from '../lib/stellar';

interface ActivityFeedProps {
  events: AppEventLog[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ events }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <h3 className="text-base font-bold text-white">Live On-Chain Event Stream</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time event subscriptions monitoring Soroban contract invocations
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
          <Radio className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-3">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:border-slate-700/80 transition-all"
          >
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-white">{evt.title}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                  {evt.type}
                </span>
              </div>
              <p className="text-slate-400">{evt.description}</p>
            </div>

            <div className="flex items-center space-x-3 text-slate-500 font-mono text-[11px] self-end sm:self-center">
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
              </div>

              {evt.txHash && (
                <a
                  href={`${STELLAR_CONFIG.explorerBaseUrl}/tx/${evt.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300"
                >
                  <span>{formatAddress(evt.txHash, 3)}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
