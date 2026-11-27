
import { formatCurrency } from '../../utils/formatters';

export default function BalanceHeader({ user, balance }) {
  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <section className="col-span-full overflow-hidden rounded-3xl bg-[#172033] p-6 shadow-lg sm:p-8">
      <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xl font-bold text-white sm:text-2xl">
              Welcome back, {user?.name?.split(' ')[0] || 'User'}!
            </p>

            <span className="rounded-full bg-[#ffc532]/15 px-3 py-1 text-[10px] font-bold tracking-wider text-[#ffc532] uppercase">
              {user?.accountStatus || 'Active'}
            </span>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Here's your account overview.
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-400">
            <span>
              Account No.{' '}
              <strong className="font-mono text-white">
                {user?.accountNumber || '------------'}
              </strong>
            </span>

            <span>
              <span className="text-[#ffc532]">●</span> As of {today}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:min-w-[260px] sm:p-6">
          <p className="text-xs font-semibold tracking-[0.15em] text-gray-400 uppercase">
            Available Balance
          </p>

          <p className="mt-3 break-all text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {formatCurrency(balance)}
          </p>

          <div className="mt-3 flex items-center gap-2 text-xs text-[#ffc532]">
            <span>◈</span>
            <span>Your current account balance</span>
          </div>
        </div>
      </div>
    </section>
  );
}
