import React, { useState, useEffect } from 'react';
import { Send, ArrowRight, Shield, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { sendNativePayment } from '../lib/transactions';
import { parseStellarError, AppError } from '../lib/errors';
import { SupportedWalletType } from '../lib/wallet';

interface SendPaymentProps {
  senderAddress: string | null;
  walletType: SupportedWalletType | null;
  recipientAddressPrefill: string;
  userBalance: string;
  onPaymentSuccess: (result: { hash: string; explorerUrl: string; amount: string; recipient: string }) => void;
  onPaymentError: (error: AppError) => void;
}

export const SendPayment: React.FC<SendPaymentProps> = ({
  senderAddress,
  walletType,
  recipientAddressPrefill,
  userBalance,
  onPaymentSuccess,
  onPaymentError,
}) => {
  const [recipient, setRecipient] = useState(recipientAddressPrefill);
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (recipientAddressPrefill) {
      setRecipient(recipientAddressPrefill);
    }
  }, [recipientAddressPrefill]);

  const validateForm = (): boolean => {
    setValidationError(null);

    if (!senderAddress) {
      setValidationError('Please connect your Freighter wallet before sending payments.');
      return false;
    }

    if (!recipient || recipient.trim().length === 0) {
      setValidationError('Recipient Stellar address is required.');
      return false;
    }

    if (!recipient.startsWith('G') || recipient.trim().length !== 56) {
      setValidationError('Invalid Stellar address. Must be 56 characters starting with "G".');
      return false;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setValidationError('Please enter a valid amount greater than 0 XLM.');
      return false;
    }

    const balanceNum = parseFloat(userBalance || '0');
    if (numAmount > balanceNum) {
      setValidationError(
        `Insufficient balance. You have ${balanceNum.toFixed(2)} XLM, but trying to send ${numAmount} XLM.`
      );
      return false;
    }

    return true;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !senderAddress) return;

    setIsSubmitting(true);
    try {
      const result = await sendNativePayment({
        senderPublicKey: senderAddress,
        recipientPublicKey: recipient.trim(),
        amount: amount.trim(),
        memo: memo.trim(),
        walletType: walletType || 'freighter',
      });

      onPaymentSuccess({
        hash: result.hash,
        explorerUrl: result.explorerUrl,
        amount: amount.trim(),
        recipient: recipient.trim(),
      });

      // Clear form on success
      setAmount('');
      setMemo('');
    } catch (err: any) {
      const parsed = parseStellarError(err);
      onPaymentError(parsed);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              LEVEL 1 · WHITE BELT
            </span>
            <h3 className="text-base font-bold text-white">Direct XLM Payment</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Instant peer-to-peer testnet transfer from client to freelancer
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
          <Send className="w-4 h-4" />
        </div>
      </div>

      {validationError && (
        <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleSend} className="mt-5 space-y-4">
        {/* Recipient Address */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Recipient Stellar Address (G...)
          </label>
          <input
            type="text"
            placeholder="e.g. GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono transition-all"
          />
        </div>

        {/* Amount in XLM */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-slate-300">Amount (XLM)</label>
              <button
                type="button"
                onClick={() => {
                  const maxVal = Math.max(0, parseFloat(userBalance || '0') - 1.5);
                  setAmount(maxVal.toString());
                }}
                className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold uppercase"
              >
                Max ({Math.max(0, parseFloat(userBalance || '0') - 1.5).toFixed(2)} XLM)
              </button>
            </div>
            <div className="relative">
              <input
                type="number"
                step="0.000001"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isSubmitting}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono transition-all pr-12"
              />
              <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400">
                XLM
              </span>
            </div>
          </div>

          {/* Memo */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Memo (Optional, max 28 chars)
            </label>
            <input
              type="text"
              maxLength={28}
              placeholder="e.g. Milestone 1 Completed"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Network Fee breakdown */}
        <div className="bg-slate-950/40 rounded-xl p-3 border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-1.5">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>Estimated Network Fee:</span>
          </div>
          <span className="font-mono text-slate-300 font-medium">0.00001 XLM (100 Stroops)</span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || !senderAddress}
          className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center space-x-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Signing & Submitting to Stellar Testnet...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Send {amount ? `${amount} XLM` : 'Payment'} Now</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
