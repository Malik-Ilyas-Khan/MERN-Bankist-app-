
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { fetchCurrentUser } from '../features/auth/authSlice';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const FILTERS = ['ALL', 'CREDITS', 'DEBITS'];

const TYPE_LABELS = {
  TRANSFER_SENT: 'Transfer Sent',
  TRANSFER_RECEIVED: 'Transfer Received',
  DEPOSIT: 'Deposit',
  WITHDRAWAL: 'Withdrawal',
  LOAN_DISBURSED: 'Loan Disbursed',
  LOAN_REPAYMENT: 'Loan Repayment',
};

export default function TransactionsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { movements = [], balance, loading } = useSelector(
    (state) => state.banking
  );

  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  const filtered = [...movements]
    .reverse()
    .filter((tx) => {
      if (filter === 'CREDITS' && tx.amount <= 0) return false;
      if (filter === 'DEBITS' && tx.amount >= 0) return false;

      const query = search.trim().toLowerCase();

      if (query) {
        return (
          tx.referenceNumber?.toLowerCase().includes(query) ||
          tx.counterpartyName?.toLowerCase().includes(query) ||
          tx.description?.toLowerCase().includes(query) ||
          tx.transactionType?.toLowerCase().includes(query) ||
          tx.status?.toLowerCase().includes(query)
        );
      }

      return true;
    });

  const totalCredits = movements
    .filter((tx) => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalDebits = movements
    .filter((tx) => tx.amount < 0)
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  return (
    <main className="min-h-screen bg-[#f8f9fc] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8870d]">
              BANKIST ONLINE BANKING
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
              Transaction History
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View, search and manage all your banking transactions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-fit rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-[#172033] transition hover:border-[#ffc532] hover:bg-yellow-50"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Account Balance */}
        <section className="mb-6 overflow-hidden rounded-3xl bg-[#172033] p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#ffc532]">
                Current Available Balance
              </p>

              <h2 className="mt-3 break-all text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {formatCurrency(balance)}
              </h2>

              <p className="mt-2 text-xs text-gray-400">
                Your latest account balance.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffc532] text-3xl font-bold text-[#172033]">
              ▤
            </div>
          </div>
        </section>

        {/* Transaction Summary */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl font-bold text-green-600">
                ↓
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Total Money In
                </p>

                <p className="mt-1 break-all text-lg font-extrabold text-green-600">
                  {formatCurrency(totalCredits)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl font-bold text-red-500">
                ↑
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Total Money Out
                </p>

                <p className="mt-1 break-all text-lg font-extrabold text-red-500">
                  {formatCurrency(totalDebits)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-50 text-xl font-bold text-[#b8870d]">
                ▤
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Total Transactions
                </p>

                <p className="mt-1 text-lg font-extrabold text-[#172033]">
                  {movements.length}
                </p>
              </div>
            </div>
          </div>

        </section>

        {/* Transaction Ledger */}
        <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

          {/* Ledger Heading */}
          <div className="border-b border-gray-100 px-5 py-6 sm:px-7">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-[#172033]">
                  Complete Transaction Ledger
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Your complete banking activity and payment records.
                </p>
              </div>

              <span className="w-fit rounded-full bg-yellow-50 px-3 py-1.5 text-xs font-bold text-[#b8870d]">
                {filtered.length} Results
              </span>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col gap-4 border-b border-gray-100 bg-[#f8f9fc] p-5 sm:px-7">

            <div className="flex flex-wrap items-center gap-2">
              {FILTERS.map((type) => {
                const active = filter === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFilter(type)}
                    aria-pressed={active}
                    className={`rounded-full px-5 py-2.5 text-xs font-bold transition duration-200 ${
                      active
                        ? 'bg-[#172033] text-[#ffc532] shadow-sm'
                        : 'border border-gray-200 bg-white text-gray-500 hover:border-[#ffc532] hover:text-[#172033]'
                    }`}
                  >
                    {type === 'ALL'
                      ? 'All Transactions'
                      : type === 'CREDITS'
                        ? 'Money In ↓'
                        : 'Money Out ↑'}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full">
              <span className="absolute top-1/2 left-4 -translate-y-1/2 text-lg text-[#b8870d]">
                ⌕
              </span>

              <input
                type="search"
                placeholder="Search reference, name, type, status or note..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-[#172033] outline-none transition placeholder:text-gray-400 focus:border-[#ffc532] focus:ring-2 focus:ring-[#ffc532]/20"
              />
            </div>

            {(search || filter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilter('ALL');
                }}
                className="w-fit text-xs font-bold text-[#b8870d] transition hover:text-[#172033]"
              >
                Clear filters ×
              </button>
            )}
          </div>

          {/* Ledger Content */}
          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#ffc532]" />

              <p className="text-sm font-medium text-gray-400">
                Loading transactions...
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-50 text-3xl text-[#b8870d]">
                ▤
              </div>

              <h3 className="mt-4 font-extrabold text-[#172033]">
                No Transactions Found
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-6 text-gray-400">
                No transactions match your current search or filter.
                Try changing your search or clearing the filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilter('ALL');
                }}
                className="mt-5 rounded-full bg-[#ffc532] px-6 py-2.5 text-xs font-extrabold text-[#172033] transition hover:bg-[#e9b326]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#172033] text-[10px] font-bold tracking-wider text-gray-300 uppercase">
                    <tr>
                      <th className="px-5 py-4">Reference</th>
                      <th className="px-5 py-4">Transaction Type</th>
                      <th className="px-5 py-4">Details</th>
                      <th className="px-5 py-4">Date & Time</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filtered.map((tx) => {
                      const isCredit = tx.amount > 0;

                      const type =
                        TYPE_LABELS[tx.transactionType] ||
                        tx.transactionType?.replaceAll('_', ' ') ||
                        'Transaction';

                      const status = tx.status || 'PENDING';

                      return (
                        <tr
                          key={tx._id || tx.referenceNumber}
                          className="transition hover:bg-[#f8f9fc]"
                        >
                          <td className="max-w-[170px] px-5 py-4">
                            <span className="block truncate font-mono text-xs font-bold text-[#172033]">
                              {tx.referenceNumber || 'N/A'}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span className="inline-flex whitespace-nowrap rounded-full bg-yellow-50 px-3 py-1.5 text-[10px] font-bold text-[#94700b]">
                              {type}
                            </span>
                          </td>

                          <td className="max-w-[190px] px-5 py-4">
                            <p className="truncate text-xs font-semibold text-[#172033]">
                              {tx.counterpartyName
                                ? isCredit
                                  ? `From ${tx.counterpartyName}`
                                  : `To ${tx.counterpartyName}`
                                : tx.description || 'No additional details'}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                            {formatDateTime(tx.createdAt)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                                status === 'COMPLETED'
                                  ? 'bg-green-50 text-green-700'
                                  : status === 'PENDING'
                                    ? 'bg-yellow-50 text-yellow-700'
                                    : 'bg-red-50 text-red-600'
                              }`}
                            >
                              {status}
                            </span>
                          </td>

                          <td
                            className={`whitespace-nowrap px-5 py-4 text-right text-sm font-extrabold ${
                              isCredit
                                ? 'text-green-600'
                                : 'text-red-500'
                            }`}
                          >
                            {isCredit ? '+' : ''}
                            {formatCurrency(tx.amount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Transaction Cards */}
              <div className="divide-y divide-gray-100 md:hidden">
                {filtered.map((tx) => {
                  const isCredit = tx.amount > 0;

                  const type =
                    TYPE_LABELS[tx.transactionType] ||
                    tx.transactionType?.replaceAll('_', ' ') ||
                    'Transaction';

                  const status = tx.status || 'PENDING';

                  return (
                    <div
                      key={tx._id || tx.referenceNumber}
                      className="space-y-3 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${
                              isCredit
                                ? 'bg-green-50 text-green-600'
                                : 'bg-red-50 text-red-500'
                            }`}
                          >
                            {isCredit ? '↓' : '↑'}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-[#172033]">
                              {tx.counterpartyName
                                ? isCredit
                                  ? `From ${tx.counterpartyName}`
                                  : `To ${tx.counterpartyName}`
                                : tx.description || type}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-400">
                              {type}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 text-sm font-extrabold ${
                            isCredit ? 'text-green-600' : 'text-red-500'
                          }`}
                        >
                          {isCredit ? '+' : ''}
                          {formatCurrency(tx.amount)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                        <div>
                          <p className="text-[10px] text-gray-400">
                            Reference
                          </p>

                          <p className="mt-1 break-all font-mono text-[10px] font-semibold text-[#172033]">
                            {tx.referenceNumber || 'N/A'}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                            status === 'COMPLETED'
                              ? 'bg-green-50 text-green-700'
                              : status === 'PENDING'
                                ? 'bg-yellow-50 text-yellow-700'
                                : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {status}
                        </span>
                      </div>

                      <p className="text-[10px] text-gray-400">
                        {formatDateTime(tx.createdAt)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Ledger Footer */}
          {!loading && filtered.length > 0 && (
            <div className="border-t border-gray-100 bg-[#f8f9fc] px-5 py-4 sm:px-7">
              <p className="text-xs text-gray-500">
                Showing{' '}
                <strong className="text-[#172033]">
                  {filtered.length}
                </strong>{' '}
                of{' '}
                <strong className="text-[#172033]">
                  {movements.length}
                </strong>{' '}
                transactions
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
