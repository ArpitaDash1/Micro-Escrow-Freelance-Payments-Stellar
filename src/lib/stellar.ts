import { Networks } from '@stellar/stellar-sdk';

export const STELLAR_CONFIG = {
  network: 'TESTNET',
  networkPassphrase: Networks.TESTNET,
  horizonUrl: 'https://horizon-testnet.stellar.org',
  sorobanRpcUrl: 'https://soroban-testnet.stellar.org',
  friendbotUrl: 'https://friendbot.stellar.org',
  explorerBaseUrl: 'https://stellar.expert/explorer/testnet',
  baseFee: '100', // stroops
};

export const getStellarExpertUrl = (
  type: 'tx' | 'account' | 'contract',
  identifier: string
): string => {
  return `${STELLAR_CONFIG.explorerBaseUrl}/${type}/${identifier}`;
};

export const formatAddress = (address?: string, chars: number = 4): string => {
  if (!address) return '';
  if (address.length <= chars * 2 + 2) return address;
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
};

export const formatXlm = (amount: string | number, decimals: number = 2): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '0.00';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 7,
  });
};
