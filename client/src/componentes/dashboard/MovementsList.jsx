
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const TYPE_LABELS = {
  TRANSFER_SENT: 'Transfer Sent',
  TRANSFER_RECEIVED: 'Transfer Received',
  DEPOSIT: 'Deposit',
  WITHDRAWAL: 'Withdrawal',
  LOAN_DISBURSED: 'Loan Disbursed',
  LOAN_REPAYMENT: 'Loan Repayment',
};

export default function MovementsList({ movements = [], sortAsc }) {
  const indexed = movements.map((mov, idx) => ({
    ...mov,
    originalIndex: idx + 1,
  }));

  const displayed = sortAsc
    ? [...indexed].sort((a, b) => a.amount - b.amount)
    : [...indexed].reverse();

  return (
    <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm lg:row-span-3">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 sm:px-7">
        <div>
          <h2 className="text-lg font-extrabold text-[#172033]">
            Recent Transactions
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Your latest banking activities
          </p>
        </div>

        <span className="rounded-full bg-yellow-50 px-3 py-1.5 text-xs font-bold text-[#b8870d]">
          {movements.length} Total
        </span>
      </div>

      <div className="h-[26rem] overflow-y-auto lg:h-[32rem]">
        {displayed.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-5 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-50 text-3xl text-[#b8870d]">
              ▤
            </div>
            <p className="mt-4 font-bold text-[#172033]">
              No transactions yet
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Your banking activities will appear here.
            </p>
          </div>
        ) : (
          displayed.map((mov) => {
            const isCredit = mov.amount > 0;
            const label =
              TYPE_LABELS[mov.transactionType] ||
              (isCredit ? 'Deposit' : 'Withdrawal');

            return (
              <div
                key={mov._id || `${mov.originalIndex}-${mov.referenceNumber}`}
                className="flex items-center justify-between gap-3 border-b border-gray-50 px-5 py-4 transition hover:bg-[#f8f9fc] sm:px-7"
              >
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
                    <p className="truncate text-sm font-bold text-[#172033]">
                      {mov.counterpartyName
                        ? isCredit
                          ? `From ${mov.counterpartyName}`
                          : `To ${mov.counterpartyName}`
                        : mov.description || label}
                    </p>

                    <p className="mt-1 text-[11px] text-gray-400">
                      {formatDateTime(mov.createdAt)}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-semibold text-gray-500">
                        {label}
                      </span>

                      <span className="h-1 w-1 rounded-full bg-gray-300" />

                      <span className="text-[10px] font-semibold text-green-600">
                        {mov.status || 'COMPLETED'}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-sm font-extrabold sm:text-base ${
                    isCredit ? 'text-green-600' : 'text-red-500'
                  }`}
                >
                  {isCredit ? '+' : ''}
                  {formatCurrency(mov.amount)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
