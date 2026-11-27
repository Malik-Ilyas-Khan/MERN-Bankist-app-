import { useState, useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { addNotification } from '../features/notifications/notificationSlice';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const [tab, setTab] = useState('loans');
  const [data, setData] = useState({
    users: [],
    loans: [],
    transactions: [],
    closedAccounts: [],
  });
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/overview');
      setData(res.data);
    } catch (err) {
      dispatch(
        addNotification({
          type: 'error',
          message: err.response?.data?.message || 'Failed to load admin data.',
        })
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleLoanDecision = async (loanId, decision) => {
    setProcessingId(loanId);
    try {
      const res = await api.patch(`/admin/loans/${loanId}/decision`, { decision });
      dispatch(addNotification({ type: 'success', message: res.data.message }));
      await loadAdminData();
    } catch (err) {
      dispatch(
        addNotification({
          type: 'error',
          message: err.response?.data?.message || 'Action failed.',
        })
      );
    } finally {
      setProcessingId(null);
    }
  };

  const pendingLoans = data.loans.filter((l) => l.status === 'PENDING');

  return (
    <div className="mt-6 max-w-6xl space-y-6 px-4 pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#444]">Administrator Control Panel</h1>
          <p className="text-xs text-[#888] sm:text-sm">
            Review loan applications, inspect user accounts, and audit system transactions
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'loans', label: `Loans (${pendingLoans.length} Pending)` },
            { id: 'users', label: `Users (${data.users.length})` },
            { id: 'closed', label: `Closed Accounts (${data.closedAccounts.length})` },
            { id: 'transactions', label: `Transactions (${data.transactions.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-[#444] text-white'
                  : 'bg-white text-[#444] shadow-2xs hover:bg-neutral-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-[#fcfcfc] p-12 text-center text-sm text-[#888]">
          Loading administrator records...
        </div>
      ) : (
        <>
          {/* LOANS TAB */}
          {tab === 'loans' && (
            <div className="overflow-hidden rounded-2xl bg-[#fcfcfc] shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#f3f3f3] text-[11px] font-semibold text-[#666] uppercase">
                    <tr>
                      <th className="px-5 py-3">Applicant</th>
                      <th className="px-5 py-3">Purpose & Term</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eee]">
                    {data.loans.map((loan) => (
                      <tr key={loan._id} className="hover:bg-neutral-50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#444]">{loan.user?.name || 'Unknown'}</p>
                          <p className="font-mono text-[11px] text-[#888]">
                            {loan.user?.accountNumber}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium">{loan.purpose}</p>
                          <p className="text-[11px] text-[#888]">{loan.durationMonths} months</p>
                        </td>
                        <td className="px-5 py-3.5 font-semibold">{formatCurrency(loan.amount)}</td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-full bg-[#f3f3f3] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                            {loan.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {loan.status === 'PENDING' ? (
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                disabled={processingId === loan._id}
                                onClick={() =>
                                  handleLoanDecision(loan._id, 'APPROVE_AND_DISBURSE')
                                }
                                className="cursor-pointer rounded-full bg-gradient-to-tl from-[#39b385] to-[#9be15c] px-3.5 py-1 text-xs font-semibold text-white"
                              >
                                Approve & Disburse
                              </button>
                              <button
                                type="button"
                                disabled={processingId === loan._id}
                                onClick={() => handleLoanDecision(loan._id, 'REJECT')}
                                className="cursor-pointer rounded-full bg-gradient-to-tl from-[#e52a5a] to-[#ff585f] px-3.5 py-1 text-xs font-semibold text-white"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-[#888]">Reviewed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {tab === 'users' && (
            <div className="overflow-hidden rounded-2xl bg-[#fcfcfc] shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#f3f3f3] text-[11px] font-semibold text-[#666] uppercase">
                    <tr>
                      <th className="px-5 py-3">Name & Email</th>
                      <th className="px-5 py-3">Account #</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eee]">
                    {data.users.map((u) => (
                      <tr key={u._id} className="hover:bg-neutral-50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold">{u.name}</p>
                          <p className="text-xs text-[#888]">{u.email}</p>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs">{u.accountNumber}</td>
                        <td className="px-5 py-3.5 uppercase">{u.role}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              u.accountStatus === 'ACTIVE'
                                ? 'bg-[#39b385]/15 text-[#39b385]'
                                : 'bg-[#e52a5a]/15 text-[#e52a5a]'
                            }`}
                          >
                            {u.accountStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-semibold">
                          {formatCurrency(u.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CLOSED ACCOUNTS TAB */}
          {tab === 'closed' && (
            <div className="overflow-hidden rounded-2xl bg-[#fcfcfc] shadow-xs">
              {data.closedAccounts.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#888]">No closed accounts found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#f3f3f3] text-[11px] font-semibold text-[#666] uppercase">
                      <tr>
                        <th className="px-5 py-3">Account Holder</th>
                        <th className="px-5 py-3">Account #</th>
                        <th className="px-5 py-3">Closed Date</th>
                        <th className="px-5 py-3">Closure Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee]">
                      {data.closedAccounts.map((u) => (
                        <tr key={u._id}>
                          <td className="px-5 py-3.5 font-semibold">{u.name}</td>
                          <td className="px-5 py-3.5 font-mono text-xs">{u.accountNumber}</td>
                          <td className="px-5 py-3.5 text-xs text-[#888]">
                            {formatDateTime(u.closedAt)}
                          </td>
                          <td className="px-5 py-3.5 text-xs">{u.closureReason || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TRANSACTIONS AUDIT TAB */}
          {tab === 'transactions' && (
            <div className="overflow-hidden rounded-2xl bg-[#fcfcfc] shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#f3f3f3] text-[11px] font-semibold text-[#666] uppercase">
                    <tr>
                      <th className="px-5 py-3">Reference</th>
                      <th className="px-5 py-3">Account</th>
                      <th className="px-5 py-3">Type</th>
                      <th className="px-5 py-3">Description</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eee]">
                    {data.transactions.map((tx) => (
                      <tr key={tx._id}>
                        <td className="px-5 py-3.5 font-mono text-xs">{tx.referenceNumber}</td>
                        <td className="px-5 py-3.5">
                          {tx.user?.name} ({tx.user?.accountNumber})
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold">{tx.transactionType}</td>
                        <td className="px-5 py-3.5 text-xs text-[#666]">{tx.description}</td>
                        <td className="px-5 py-3.5 text-xs text-[#888]">
                          {formatDateTime(tx.createdAt)}
                        </td>
                        <td
                          className={`px-5 py-3.5 text-right font-semibold ${
                            tx.amount >= 0 ? 'text-[#39b385]' : 'text-[#e52a5a]'
                          }`}
                        >
                          {formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}