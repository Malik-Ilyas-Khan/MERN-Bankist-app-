
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { fetchCurrentUser } from '../features/auth/authSlice';

import BalanceHeader from '../componentes/dashboard/BalanceHeader';
import MovementsList from '../componentes/dashboard/MovementsList';
import TransferCard from '../componentes/dashboard/TransferCard';
import CloseAccountCard from '../componentes/dashboard/CloseAccountCard';
import SummaryBar from '../componentes/dashboard/SummaryBar';

export default function DashboardPage() {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const {
    balance,
    movements,
    sortAsc,
    loading,
  } = useSelector((state) => state.banking);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <main className="min-h-screen bg-[#f8f9fc] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Dashboard Header */}
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8870d]">
            BANKIST ONLINE BANKING
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
            My Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your account, track transactions and control your money.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">

          {/* Balance */}
          <BalanceHeader
            user={user}
            balance={balance}
          />

          {/* Transactions */}
          {loading && movements.length === 0 ? (
            <div className="flex min-h-[400px] items-center justify-center rounded-3xl border border-gray-100 bg-white text-sm font-medium text-gray-400 shadow-sm lg:row-span-2">
              Loading your transactions...
            </div>
          ) : (
            <MovementsList
              movements={movements}
              sortAsc={sortAsc}
            />
          )}

          {/* Quick Actions */}
          <aside className="flex flex-col gap-5">
            <div>
              <h2 className="text-lg font-extrabold text-[#172033]">
                Quick Actions
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Manage your banking activities
              </p>
            </div>

            <TransferCard />

            <CloseAccountCard />

            <div className="rounded-2xl bg-[#172033] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ffc532]/15 text-xl text-[#ffc532]">
                ✓
              </div>

              <h3 className="mt-4 text-sm font-bold text-white">
                Your Security Matters
              </h3>

              <p className="mt-2 text-xs leading-6 text-gray-400">
                Keep your account credentials and transaction PIN private
                to help protect your banking account.
              </p>
            </div>
          </aside>

          {/* Summary */}
          <SummaryBar
            movements={movements}
            sortAsc={sortAsc}
          />

        </div>
      </div>
    </main>
  );
}
