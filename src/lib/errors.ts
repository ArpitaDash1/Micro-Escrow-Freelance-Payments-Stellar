export enum AppErrorCode {
  WALLET_NOT_FOUND = 'WALLET_NOT_FOUND',
  USER_REJECTED = 'USER_REJECTED',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  NETWORK_MISMATCH = 'NETWORK_MISMATCH',
  INVALID_ADDRESS = 'INVALID_ADDRESS',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  CONTRACT_CALL_FAILED = 'CONTRACT_CALL_FAILED',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface AppError {
  code: AppErrorCode;
  title: string;
  message: string;
  resolution?: string;
  raw?: unknown;
}

export function parseStellarError(error: unknown): AppError {
  if (!error) {
    return {
      code: AppErrorCode.UNKNOWN_ERROR,
      title: 'Unknown Error',
      message: 'An unexpected error occurred.',
    };
  }

  const errString = typeof error === 'string' ? error : (error as any)?.message || JSON.stringify(error);

  // 1. Wallet not found / not installed
  if (
    errString.includes('Freighter is not installed') ||
    errString.includes('No wallet found') ||
    errString.includes('wallet not detected')
  ) {
    return {
      code: AppErrorCode.WALLET_NOT_FOUND,
      title: 'Freighter Wallet Not Found',
      message: 'Freighter browser extension was not detected. Please install Freighter to connect.',
      resolution: 'Install Freighter from https://www.freighter.app/ and refresh the page.',
      raw: error,
    };
  }

  // 2. User rejected connection or transaction signing
  if (
    errString.includes('User declined') ||
    errString.includes('User rejected') ||
    errString.includes('rejected') ||
    errString.includes('declined') ||
    errString.includes('canceled')
  ) {
    return {
      code: AppErrorCode.USER_REJECTED,
      title: 'Transaction Request Cancelled',
      message: 'You rejected or closed the signature prompt in your wallet.',
      resolution: 'Retry the action and approve the prompt in your Freighter extension.',
      raw: error,
    };
  }

  // 3. Insufficient balance
  if (
    errString.includes('op_underfunded') ||
    errString.includes('insufficient balance') ||
    errString.includes('underfunded') ||
    errString.includes('tx_insufficient_balance') ||
    errString.includes('tx_insufficient_fee')
  ) {
    return {
      code: AppErrorCode.INSUFFICIENT_BALANCE,
      title: 'Insufficient XLM Balance',
      message: 'Your account does not have enough testnet XLM to cover this payment and network reserve fees.',
      resolution: 'Use the Friendbot testnet faucet in the header to fund your wallet with 10,000 testnet XLM.',
      raw: error,
    };
  }

  // 4. Invalid Address
  if (
    errString.includes('invalid public key') ||
    errString.includes('Invalid address') ||
    errString.includes('op_no_destination')
  ) {
    return {
      code: AppErrorCode.INVALID_ADDRESS,
      title: 'Invalid Stellar Address',
      message: 'The recipient address is either invalid or does not exist on Stellar Testnet.',
      resolution: 'Double check the 56-character G... address or use a funded test account.',
      raw: error,
    };
  }

  // 5. Network Mismatch
  if (errString.includes('Network mismatch') || errString.includes('PUBLIC') || errString.includes('TESTNET')) {
    return {
      code: AppErrorCode.NETWORK_MISMATCH,
      title: 'Network Mismatch',
      message: 'Your wallet is not configured for Stellar Testnet.',
      resolution: 'Switch your Freighter wallet network setting to "Testnet" in settings.',
      raw: error,
    };
  }

  // Default / generic failure
  return {
    code: AppErrorCode.TRANSACTION_FAILED,
    title: 'Transaction Failed',
    message: errString.length > 200 ? `${errString.slice(0, 200)}...` : errString,
    resolution: 'Check your network connection and testnet account status.',
    raw: error,
  };
}
