import { Horizon } from '@stellar/stellar-sdk';
import { STELLAR_CONFIG } from './stellar';

const horizonServer = new Horizon.Server(STELLAR_CONFIG.horizonUrl);

export interface AccountBalanceInfo {
  xlm: string;
  sequence: string;
  subentryCount: number;
  isFunded: boolean;
}

/**
 * Fetch native XLM balance and account info from Horizon
 */
export async function fetchAccountBalance(publicKey: string): Promise<AccountBalanceInfo> {
  try {
    const account = await horizonServer.loadAccount(publicKey);
    const nativeBalanceObj = account.balances.find(
      (b) => b.asset_type === 'native'
    );
    const xlmBalance = nativeBalanceObj ? nativeBalanceObj.balance : '0.0000000';

    return {
      xlm: xlmBalance,
      sequence: account.sequenceNumber(),
      subentryCount: account.subentry_count,
      isFunded: true,
    };
  } catch (error: any) {
    if (error?.response?.status === 404) {
      // Account does not exist on testnet yet
      return {
        xlm: '0.0000000',
        sequence: '0',
        subentryCount: 0,
        isFunded: false,
      };
    }
    throw error;
  }
}

/**
 * Request testnet funding from Friendbot faucet
 */
export async function requestFriendbotFunding(publicKey: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(`${STELLAR_CONFIG.friendbotUrl}?addr=${encodeURIComponent(publicKey)}`);
    if (response.ok) {
      return { success: true, message: 'Successfully funded account with 10,000 Testnet XLM!' };
    }
    const errorData = await response.json().catch(() => ({}));
    return {
      success: false,
      message: errorData.detail || 'Friendbot could not fund account. Please try again.',
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || 'Network error communicating with Friendbot faucet.',
    };
  }
}
