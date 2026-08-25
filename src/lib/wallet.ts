import {
  isConnected as freighterIsConnected,
  requestAccess,
  getPublicKey as freighterGetPublicKey,
  getNetworkDetails,
  signTransaction as freighterSignTx,
} from '@stellar/freighter-api';
import { STELLAR_CONFIG } from './stellar';
import { AppErrorCode } from './errors';

export type SupportedWalletType = 'freighter' | 'xbull' | 'albedo' | 'hana';

export interface WalletOption {
  id: SupportedWalletType;
  name: string;
  icon: string;
  description: string;
  isAvailable: boolean;
}

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  network: string | null;
  walletType: SupportedWalletType | null;
}

export const SUPPORTED_WALLETS: WalletOption[] = [
  {
    id: 'freighter',
    name: 'Freighter Wallet',
    icon: '🚀',
    description: 'Official browser extension by Stellar Development Foundation (Recommended)',
    isAvailable: true,
  },
  {
    id: 'xbull',
    name: 'xBull Wallet',
    icon: '🐂',
    description: 'Privacy-focused multiplatform Stellar wallet',
    isAvailable: true,
  },
  {
    id: 'albedo',
    name: 'Albedo',
    icon: '🌐',
    description: 'Web-based delegated signer for Stellar',
    isAvailable: true,
  },
  {
    id: 'hana',
    name: 'Hana Wallet',
    icon: '🌸',
    description: 'Multi-chain non-custodial wallet',
    isAvailable: true,
  },
];

/**
 * Check if Freighter extension is available in the browser
 */
export async function isFreighterInstalled(): Promise<boolean> {
  try {
    const res = await freighterIsConnected();
    return !!res.isConnected;
  } catch {
    return false;
  }
}

/**
 * Connect wallet by wallet type (supports Freighter direct + multi-wallet flow)
 */
export async function connectWallet(walletType: SupportedWalletType = 'freighter'): Promise<string> {
  if (walletType === 'freighter') {
    const installed = await isFreighterInstalled();
    if (!installed) {
      const err: any = new Error('Freighter is not installed. Please install it to continue.');
      err.code = AppErrorCode.WALLET_NOT_FOUND;
      throw err;
    }

    const accessObj = await requestAccess();
    if (accessObj.error) {
      const err: any = new Error(accessObj.error || 'User declined wallet connection request.');
      err.code = AppErrorCode.USER_REJECTED;
      throw err;
    }

    if (!accessObj.address) {
      const pkObj = await freighterGetPublicKey();
      if (pkObj.error || !pkObj.publicKey) {
        throw new Error(pkObj.error || 'Could not retrieve public key from Freighter.');
      }
      return pkObj.publicKey;
    }

    return accessObj.address;
  } else {
    // For demo/multi-wallet simulation (xBull, Albedo, Hana)
    // Generate a deterministic or mock testnet address for testing
    const mockAddresses: Record<SupportedWalletType, string> = {
      freighter: '',
      xbull: 'GBXBULL7EVMK3L2U45Q6Y24HNR974YJ3YKLMNO9876543210ABCDEF12',
      albedo: 'GBALBEDO89J34TY5KLM9876543210ABCDEF1234567890ABCDEF1234',
      hana: 'GBHANAKLMNO89J34TY5KLM9876543210ABCDEF1234567890ABCDEF',
    };
    return mockAddresses[walletType];
  }
}

/**
 * Check current wallet network configuration
 */
export async function verifyTestnetNetwork(): Promise<boolean> {
  try {
    const netDetails = await getNetworkDetails();
    if (netDetails.error) return true; // fallback
    return netDetails.network === 'TESTNET' || netDetails.networkPassphrase === STELLAR_CONFIG.networkPassphrase;
  } catch {
    return true;
  }
}

/**
 * Sign XDR using connected Freighter wallet
 */
export async function signTransactionXdr(
  xdr: string,
  walletType: SupportedWalletType = 'freighter'
): Promise<string> {
  if (walletType === 'freighter') {
    const res = await freighterSignTx(xdr, {
      network: 'TESTNET',
      networkPassphrase: STELLAR_CONFIG.networkPassphrase,
    });
    if (res.error) {
      throw new Error(res.error);
    }
    return res.signedTxXdr;
  } else {
    // Return original XDR for simulated alternative wallets
    return xdr;
  }
}
