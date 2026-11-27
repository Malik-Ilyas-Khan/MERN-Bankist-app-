
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import {
  verifyTransferRecipient,
  executeMoneyTransfer,
  resetTransferState,
} from '../features/banking/bankingSlice';

import { formatCurrency } from '../utils/formatters';

const createIdempotencyKey = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

export default function TransferPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useSelector((state) => state.auth);

  const {
    balance,
    transferLoading,
    verifyingRecipient,
    verifiedRecipient,
    recipientError,
    transferError,
    lastTransferReceipt,
  } = useSelector((state) => state.banking);

  const [accountNumber, setAccountNumber] = useState(
    location.state?.prefillAccountNumber || ''
  );

  const [amount, setAmount] = useState(
    location.state?.prefillAmount || ''
  );

  const [pin, setPin] = useState('');
  const [localError, setLocalError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [idempotencyKey, setIdempotencyKey] = useState(
    createIdempotencyKey
  );

  useEffect(() => {
    dispatch(resetTransferState());
  }, [dispatch]);

  const handleAccountNumberChange = (value) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 12);

    setAccountNumber(cleaned);
    setLocalError('');

    dispatch(resetTransferState());
  };

  const handleReviewTransfer = async (e) => {
    e.preventDefault();

    setLocalError('');
    setShowConfirmModal(false);

    if (!/^\d{12}$/.test(accountNumber)) {
      setLocalError('Please enter a valid 12-digit account number.');
      return;
    }

    const numericAmount = Number(amount);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      Math.round(numericAmount * 100) !== numericAmount * 100
    ) {
      setLocalError(
        'Please enter a valid amount with up to two decimal places.'
      );
      return;
    }

    if (numericAmount > balance) {
      setLocalError(
        `Insufficient balance. Available balance: ${formatCurrency(balance)}.`
      );
      return;
    }

    if (!/^\d{4,6}$/.test(pin)) {
      setLocalError('Please enter your 4–6 digit account PIN.');
      return;
    }

    try {
      await dispatch(
        verifyTransferRecipient(accountNumber)
      ).unwrap();

      setShowConfirmModal(true);
    } catch (error) {
      setLocalError(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to verify recipient account.'
      );
    }
  };

  const handleConfirmTransfer = async () => {
    if (transferLoading || !verifiedRecipient) return;

    setLocalError('');
    setShowConfirmModal(false);

    const result = await dispatch(
      executeMoneyTransfer({
        recipientAccountNumber: verifiedRecipient.accountNumber,
        amount: Number(amount),
        pin,
        idempotencyKey,
      })
    );

    if (executeMoneyTransfer.fulfilled.match(result)) {
      setPin('');
      setAmount('');
      setAccountNumber('');
      setIdempotencyKey(createIdempotencyKey());
    } else {
      setLocalError(
        result.payload?.message ||
          'Transfer failed. Please check your transaction history.'
      );
    }
  };

  const displayedError =
    localError || recipientError || transferError;

  const isBusy = transferLoading || verifyingRecipient;

  return (
    <main className="min-h-screen bg-[#f8f9fc] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8870d]">
              BANKIST ONLINE BANKING
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
              Money Transfer
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Send money securely and conveniently to another Bankist account.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-fit rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#172033] transition hover:border-[#ffc532] hover:bg-yellow-50"
          >
            ← Back to Dashboard
          </button>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">

          {/* Main Transfer Form */}
          <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

            {/* Card Header */}
            <div className="bg-[#172033] px-6 py-7 sm:px-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#ffc532]">
                    Secure Transaction
                  </p>

                  <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                    Transfer Money
                  </h2>

                  <p className="mt-2 max-w-md text-xs leading-6 text-gray-400">
                    Enter the recipient's account details, choose an amount,
                    and securely confirm your transaction.
                  </p>
                </div>

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#ffc532] text-3xl font-bold text-[#172033]">
                  ↗
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white">
                  ✓ PIN Protected
                </span>

                <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white">
                  ✓ Account Verification
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8">

              {/* Successful Receipt */}
              {lastTransferReceipt && (
                <div className="mb-6 overflow-hidden rounded-2xl border border-green-100 bg-green-50 p-5">

                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl font-bold text-green-600">
                      ✓
                    </div>

                    <div>
                      <h3 className="font-extrabold text-green-800">
                        Transfer Successful!
                      </h3>

                      <p className="mt-1 text-xs text-green-600">
                        Your transaction has been processed.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-white p-4">
                    <p className="text-xs text-gray-400">
                      Transaction Reference
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-bold text-[#172033]">
                      {lastTransferReceipt.referenceNumber}
                    </p>

                    <div className="mt-4 flex justify-between gap-3 border-t border-gray-100 pt-4">
                      <span className="text-xs text-gray-500">
                        Updated Balance
                      </span>

                      <strong className="text-sm text-green-600">
                        {formatCurrency(lastTransferReceipt.balance)}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="mt-4 w-full rounded-full bg-[#172033] px-5 py-3 text-sm font-bold text-[#ffc532] transition hover:bg-black"
                  >
                    Return to Dashboard →
                  </button>
                </div>
              )}

              {/* Error Message */}
              {displayedError && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
                >
                  <div className="flex items-start gap-2">
                    <span className="font-bold">!</span>
                    <p>{displayedError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleReviewTransfer} className="space-y-6">

                {/* Recipient */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-[#172033]">
                    Recipient's Account Number
                  </label>

                  <div className="relative">
                    <span className="absolute top-1/2 left-4 -translate-y-1/2 text-xl text-[#b8870d]">
                      ▤
                    </span>

                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={12}
                      required
                      placeholder="Enter 12-digit account number"
                      value={accountNumber}
                      onChange={(e) =>
                        handleAccountNumberChange(e.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-[#f8f9fc] py-3.5 pr-4 pl-12 font-mono text-sm font-semibold tracking-wider text-[#172033] outline-none transition placeholder:font-sans placeholder:tracking-normal placeholder:text-gray-400 focus:border-[#ffc532] focus:bg-white focus:ring-2 focus:ring-[#ffc532]/20"
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Enter the registered 12-digit account number.
                  </p>
                </div>

                {/* Amount */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-[#172033]">
                    Transfer Amount
                  </label>

                  <div className="relative">
                    <span className="absolute top-1/2 left-4 -translate-y-1/2 text-sm font-bold text-[#b8870d]">
                      $
                    </span>

                    <input
                      type="number"
                      required
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => {
                        setAmount(e.target.value);
                        setLocalError('');
                      }}
                      className="w-full rounded-xl border border-gray-200 bg-[#f8f9fc] py-3.5 pr-4 pl-12 text-sm font-semibold text-[#172033] outline-none transition placeholder:text-gray-400 focus:border-[#ffc532] focus:bg-white focus:ring-2 focus:ring-[#ffc532]/20"
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Enter an amount with up to two decimal places.
                  </p>
                </div>

                {/* PIN */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-[#172033]">
                    Account Security PIN
                  </label>

                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    required
                    maxLength={6}
                    placeholder="Enter your 4–6 digit PIN"
                    value={pin}
                    onChange={(e) =>
                      setPin(
                        e.target.value.replace(/\D/g, '').slice(0, 6)
                      )
                    }
                    className="w-full rounded-xl border border-gray-200 bg-[#f8f9fc] px-4 py-3.5 text-center text-base tracking-[0.5em] text-[#172033] outline-none transition placeholder:font-sans placeholder:tracking-normal placeholder:text-gray-400 focus:border-[#ffc532] focus:bg-white focus:ring-2 focus:ring-[#ffc532]/20"
                  />

                  <p className="mt-2 text-xs text-gray-400">
                    Your PIN is required to authorize this transaction.
                  </p>
                </div>

                {/* Buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    disabled={isBusy}
                    className="rounded-full border border-gray-200 px-7 py-3 text-sm font-bold text-gray-500 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isBusy || !!lastTransferReceipt}
                    className="rounded-full bg-[#ffc532] px-8 py-3 text-sm font-extrabold text-[#172033] shadow-sm transition hover:bg-[#e9b326] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {verifyingRecipient
                      ? 'Verifying Account...'
                      : 'Review Transfer →'}
                  </button>

                </div>
              </form>
            </div>
          </section>

          {/* Right Sidebar */}
          <aside className="flex flex-col gap-5">

            {/* Sender Account */}
            <div className="rounded-3xl bg-[#172033] p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#ffc532]">
                Sending From
              </p>

              <h3 className="mt-4 text-lg font-extrabold text-white">
                {user?.name || 'Your Account'}
              </h3>

              <p className="mt-1 break-all font-mono text-xs text-gray-400">
                {user?.accountNumber || '------------'}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-xs font-medium text-gray-400">
                  Available Balance
                </p>

                <p className="mt-2 break-all text-2xl font-extrabold text-[#ffc532]">
                  {formatCurrency(balance)}
                </p>
              </div>

              <div className="mt-5 rounded-xl bg-white/5 px-4 py-3">
                <p className="text-xs text-gray-400">
                  Account Status
                </p>

                <p className="mt-1 text-xs font-bold capitalize text-green-400">
                  ● {user?.accountStatus || 'Active'}
                </p>
              </div>
            </div>

            {/* Transfer Steps */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-base font-extrabold text-[#172033]">
                How It Works
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Complete three simple steps.
              </p>

              <div className="mt-6 space-y-5">
                {[
                  {
                    number: '01',
                    title: 'Enter Details',
                    description: 'Provide the recipient account and amount.',
                  },
                  {
                    number: '02',
                    title: 'Verify Account',
                    description: 'Review the recipient information.',
                  },
                  {
                    number: '03',
                    title: 'Confirm Transfer',
                    description: 'Authorize the transfer with your PIN.',
                  },
                ].map((step) => (
                  <div key={step.number} className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-sm font-extrabold text-[#b8870d]">
                      {step.number}
                    </div>

                    <div>
                      <p className="text-sm font-bold text-[#172033]">
                        {step.title}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-gray-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security Information */}
            <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-5">
              <div className="flex items-center gap-2">
                <span className="text-xl text-[#b8870d]">✓</span>

                <h3 className="text-sm font-extrabold text-[#72530b]">
                  Security Reminder
                </h3>
              </div>

              <p className="mt-2 text-xs leading-6 text-[#72530b]">
                Always verify the recipient's name and account number before
                confirming a transfer. Never share your account PIN.
              </p>
            </div>

          </aside>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && verifiedRecipient && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !transferLoading) {
              setShowConfirmModal(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transfer-confirm-title"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="bg-[#172033] px-6 py-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#ffc532]">
                    Final Verification
                  </p>

                  <h3
                    id="transfer-confirm-title"
                    className="mt-2 text-xl font-extrabold text-white"
                  >
                    Confirm Transfer
                  </h3>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ffc532] text-2xl font-bold text-[#172033]">
                  ↗
                </div>
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Review all transaction details before sending.
              </p>
            </div>

            <div className="p-6">

              {/* Recipient */}
              <div className="rounded-2xl bg-[#f8f9fc] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Sending Money To
                </p>

                <p className="mt-2 text-lg font-extrabold text-[#172033]">
                  {verifiedRecipient.name}
                </p>

                <p className="mt-1 break-all font-mono text-xs text-gray-500">
                  {verifiedRecipient.accountNumber}
                </p>
              </div>

              {/* Amount Details */}
              <div className="my-5 space-y-4">
                <div className="flex justify-between gap-3">
                  <span className="text-sm text-gray-500">
                    Transfer Amount
                  </span>

                  <strong className="text-sm font-extrabold text-[#172033]">
                    {formatCurrency(Number(amount))}
                  </strong>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-sm text-gray-500">
                    Transfer Fee
                  </span>

                  <strong className="text-sm text-[#172033]">
                    {formatCurrency(0)}
                  </strong>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex justify-between gap-3">
                    <span className="text-sm font-bold text-[#172033]">
                      Remaining Balance
                    </span>

                    <strong className="text-base font-extrabold text-green-600">
                      {formatCurrency(
                        balance - Number(amount)
                      )}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Warning */}
              <div className="rounded-xl border border-yellow-100 bg-yellow-50 p-3">
                <p className="text-xs leading-5 text-[#72530b]">
                  Please make sure the recipient's name and account number
                  are correct. Once confirmed, this transfer will update both
                  accounts.
                </p>
              </div>

              {/* Modal Buttons */}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  disabled={transferLoading}
                  className="flex-1 rounded-full border border-gray-200 px-5 py-3 text-sm font-bold text-gray-500 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Edit Details
                </button>

                <button
                  type="button"
                  onClick={handleConfirmTransfer}
                  disabled={transferLoading || !verifiedRecipient}
                  className="flex-1 rounded-full bg-[#ffc532] px-5 py-3 text-sm font-extrabold text-[#172033] transition hover:bg-[#e9b326] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {transferLoading ? 'Sending...' : 'Confirm & Send'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
