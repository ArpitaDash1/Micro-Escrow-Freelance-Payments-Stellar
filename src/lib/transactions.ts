import {
  Horizon,
  TransactionBuilder,
  Asset,
  Operation,
  Memo,
  Transaction,
} from '@stellar/stellar-sdk';
import { STELLAR_CONFIG } from './stellar';
import { signTransactionXdr, SupportedWalletType } from './wallet';

const horizonServer = new Horizon.Server(STELLAR_CONFIG.horizonUrl);

export interface SendPaymentParams {
  senderPublicKey: string;
  recipientPublicKey: string;
  amount: string;
  memo?: string;
  walletType?: SupportedWalletType;
}

export interface SendPaymentResult {
  successful: boolean;
  hash: string;
  ledger?: number;
  explorerUrl: string;
  envelopeXdr?: string;
}

/**
 * Build, sign with Freighter / selected wallet, and submit a native XLM payment to Stellar Testnet
 */
export async function sendNativePayment(params: SendPaymentParams): Promise<SendPaymentResult> {
  const { senderPublicKey, recipientPublicKey, amount, memo, walletType = 'freighter' } = params;

  // 1. Load source account sequence from Horizon
  const sourceAccount = await horizonServer.loadAccount(senderPublicKey);

  // 2. Build the payment transaction
  const txBuilder = new TransactionBuilder(sourceAccount, {
    fee: STELLAR_CONFIG.baseFee,
    networkPassphrase: STELLAR_CONFIG.networkPassphrase,
  }).addOperation(
    Operation.payment({
      destination: recipientPublicKey,
      asset: Asset.native(),
      amount: amount.toString(),
    })
  ).setTimeout(60);

  if (memo && memo.trim().length > 0) {
    txBuilder.addMemo(Memo.text(memo.trim().slice(0, 28)));
  }

  const builtTx = txBuilder.build();
  const rawXdr = builtTx.toXDR();

  // 3. Sign transaction via wallet extension
  const signedXdr = await signTransactionXdr(rawXdr, walletType);

  // 4. Submit signed transaction to Horizon
  const transactionToSubmit = new Transaction(signedXdr, STELLAR_CONFIG.networkPassphrase);
  const response = await horizonServer.submitTransaction(transactionToSubmit);

  const hash = response.hash;
  const explorerUrl = `${STELLAR_CONFIG.explorerBaseUrl}/tx/${hash}`;

  return {
    successful: response.successful,
    hash: hash,
    ledger: response.ledger,
    explorerUrl: explorerUrl,
    envelopeXdr: signedXdr,
  };
}
