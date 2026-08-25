export interface AppEventLog {
  id: string;
  type: 'EscrowCreated' | 'EscrowFunded' | 'EscrowReleased' | 'DisputeRaised' | 'DisputeResolved' | 'PaymentSent';
  title: string;
  description: string;
  timestamp: number;
  txHash?: string;
}

export const INITIAL_EVENTS: AppEventLog[] = [
  {
    id: 'evt-1',
    type: 'EscrowFunded',
    title: 'Escrow #ESC-101 Funded',
    description: 'Client deposited 250 XLM into escrow contract. Status updated to Pending.',
    timestamp: Date.now() - 3600000 * 12,
    txHash: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
  },
  {
    id: 'evt-2',
    type: 'EscrowCreated',
    title: 'Escrow #ESC-102 Created',
    description: 'Contract terms established for 120 XLM.',
    timestamp: Date.now() - 3600000 * 4,
  },
];
