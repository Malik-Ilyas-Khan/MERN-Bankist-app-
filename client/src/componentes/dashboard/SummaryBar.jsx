
import { useDispatch } from 'react-redux';
import { toggleSort } from '../../features/banking/bankingSlice';
import { formatCurrency } from '../../utils/formatters';

export default function SummaryBar({ movements = [], sortAsc }) {
  const dispatch = useDispatch();

  const totalIn = movements
    .filter((m) => m.amount > 0)
    .reduce((sum, m) => sum + m.amount, 0);

  const totalOut = movements
    .filter((m) => m.amount < 0)
    .reduce((sum, m) => sum + Math.abs(m.amount), 0);

  const summaryItems = [
    {
      title: 'Total Money In',
      value: formatCurrency(totalIn),
      icon: '↓',
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Total Money Out',
      value: formatCurrency(totalOut),
      icon: '↑',
      color: 'text-red-500',
      bg: 'bg-red-50',
    },
  ];

  return (
    <section className="col-span-full rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#172033]">
            Account Summary
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Overview of your incoming and outgoing money
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch(toggleSort())}
          className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-xs font-bold text-[#172033] transition hover:border-[#ffc532] hover:bg-yellow-50"
        >
          <span className="text-base text-[#b8870d]">
            {sortAsc ? '↑' : '↓'}
          </span>
          Sort {sortAsc ? 'Ascending' : 'Newest First'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {summaryItems.map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-4 rounded-2xl bg-[#f8f9fc] p-5"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold ${item.bg} ${item.color}`}
            >
              {item.icon}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-400">
                {item.title}
              </p>
              <p className={`mt-1 break-all text-lg font-extrabold ${item.color}`}>
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}