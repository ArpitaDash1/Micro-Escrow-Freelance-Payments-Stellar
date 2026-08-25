export type EscrowStatus = 'Created' | 'Pending' | 'Released' | 'Disputed' | 'Refunded';

export interface EscrowRecord {
  id: string;
  title: string;
  description: string;
  client: string;
  freelancer: string;
  arbitrator: string;
  amount: string; // in XLM
  status: EscrowStatus;
  createdAt: number;
  fundedAt?: number;
  resolvedAt?: number;
  txHash?: string;
}

export interface ReputationRecord {
  address: string;
  completedJobs: number;
  disputesWon: number;
  disputesLost: number;
  totalVolumeXlm: string;
}

// Initial mock state for demo purposes prior to contract RPC deployment
export const INITIAL_ESCROWS: EscrowRecord[] = [
  {
    id: 'ESC-101',
    title: 'Smart Contract Audit & Formal Verification',
    description: 'Security review and test coverage analysis for Soroban escrow protocol.',
    client: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
    freelancer: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
    arbitrator: 'GARBITRATOR3J7K8L9M0N1P2Q3R4S5T6U7V8W9X0Y1Z2A3B4C5D6E7F8G',
    amount: '250',
    status: 'Pending',
    createdAt: Date.now() - 3600000 * 24,
    fundedAt: Date.now() - 3600000 * 12,
    txHash: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
  },
  {
    id: 'ESC-102',
    title: 'Frontend dApp UI Design & React Integration',
    description: 'Implement mobile-responsive UI with StellarWalletsKit and Sonner alerts.',
    client: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
    freelancer: 'GCEXAMPLEFREELANCER5432167890ABCDEF1234567890ABCDEF123456',
    arbitrator: 'GARBITRATOR3J7K8L9M0N1P2Q3R4S5T6U7V8W9X0Y1Z2A3B4C5D6E7F8G',
    amount: '120',
    status: 'Created',
    createdAt: Date.now() - 3600000 * 4,
  },
];

export const INITIAL_REPUTATION: Record<string, ReputationRecord> = {
  GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7: {
    address: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
    completedJobs: 14,
    disputesWon: 2,
    disputesLost: 0,
    totalVolumeXlm: '12,500',
  },
  GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5: {
    address: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
    completedJobs: 28,
    disputesWon: 3,
    disputesLost: 1,
    totalVolumeXlm: '34,200',
  },
};
