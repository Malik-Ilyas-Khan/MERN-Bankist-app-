
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import api from '../../services/api';
import { addNotification } from '../../features/notifications/notificationSlice';

export default function CloseAccountCard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [closing, setClosing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleCloseAccount = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your account name.');
      return;
    }

    if (!/^\d{4,6}$/.test(pin)) {
      setError('Please enter your valid 4–6 digit PIN.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to permanently close your banking account? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      setClosing(true);

      const { data } = await api.post('/account/close', {
        name: name.trim(),
        pin,
      });

      setSuccess(true);

      dispatch(
        addNotification({
          type: 'success',
          message:
            data.message || 'Your account has been closed successfully.',
        })
      );

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to close your account. Please try again.'
      );
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
      <button
        type="button"
        disabled={success}
        onClick={() => {
          setShowForm((prev) => !prev);
          setError('');
        }}
        className="group flex w-full items-center gap-4 text-left"
      >
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-2xl font-bold text-red-500 transition duration-300 group-hover:bg-red-500 group-hover:text-white">
          ×
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-extrabold text-[#172033]">
            Close Account
          </h3>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            Permanently close your banking account.
          </p>
        </div>

        <span className="text-lg font-semibold text-gray-400">
          {showForm ? '−' : '+'}
        </span>
      </button>

      {showForm && !success && (
        <div className="mt-5 border-t border-gray-100 pt-5">
          <div className="mb-4 rounded-xl bg-red-50 p-3">
            <p className="text-xs font-bold text-red-600">
              Security Warning
            </p>
            <p className="mt-1 text-xs leading-5 text-red-500">
              Closing your account is permanent. Make sure you have reviewed
              your remaining balance and transactions before continuing.
            </p>
          </div>

          <form onSubmit={handleCloseAccount} className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold text-[#172033]">
                Confirm Account Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={user?.name || 'Enter your full name'}
                autoComplete="name"
                className="w-full rounded-xl border border-gray-200 bg-[#f8f9fc] px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#ffc532] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#172033]">
                Confirm Security PIN
              </label>

              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="Enter 4–6 digit PIN"
                autoComplete="off"
                className="w-full rounded-xl border border-gray-200 bg-[#f8f9fc] px-4 py-3 text-center text-sm tracking-[0.4em] text-[#172033] outline-none transition focus:border-[#ffc532] focus:bg-white"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-medium text-red-600"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={closing}
              className="w-full rounded-full bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {closing ? 'Verifying...' : 'Verify & Close Account'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setError('');
              }}
              disabled={closing}
              className="w-full rounded-full border border-gray-200 py-3 text-sm font-semibold text-gray-500 transition hover:bg-gray-50"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {success && (
        <div className="mt-5 rounded-xl border border-green-100 bg-green-50 p-4 text-center">
          <p className="font-bold text-green-700">
            Account closed successfully.
          </p>
          <p className="mt-1 text-xs text-green-600">
            Redirecting you to login...
          </p>
        </div>
      )}
    </div>
  );
}
