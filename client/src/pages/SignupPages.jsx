
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import hero from '../assets/hero.png';

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    pin: '',
  });

  const [validationMsg, setValidationMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }

    return () => dispatch(clearAuthError());
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'pin') {
      setFormData((prev) => ({
        ...prev,
        pin: value.replace(/\D/g, '').slice(0, 6),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationMsg('');

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();

    if (name.length < 2) {
      return setValidationMsg('Please enter your full name.');
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return setValidationMsg('Please enter a valid email address.');
    }

    if (formData.password.length < 8) {
      return setValidationMsg('Password must be at least 8 characters.');
    }

    if (formData.password !== formData.confirmPassword) {
      return setValidationMsg('Your passwords do not match.');
    }

    if (!/^\d{4,6}$/.test(formData.pin)) {
      return setValidationMsg(
        'Your security PIN must contain 4 to 6 digits.'
      );
    }

    // IMPORTANT: Send confirmPassword too.
    const registrationData = {
      name,
      email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      pin: formData.pin,
    };

    const res = await dispatch(registerUser(registrationData));

    if (registerUser.fulfilled.match(res)) {
      navigate('/dashboard', { replace: true });
    }
  };

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-gray-400 focus:border-[#ffc532] focus:bg-white focus:ring-2 focus:ring-[#ffc532]/20';

  return (
    <main className="min-h-[calc(100vh-76px)] bg-[#f5f7fa] px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70 lg:grid-cols-2">

        {/* Left Welcome Panel */}
        <section className="relative flex min-h-[320px] flex-col justify-between overflow-hidden bg-[#172033] p-8 text-white sm:p-10 lg:min-h-[760px] lg:p-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ffc532]/15 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#39b385]/15 blur-3xl" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white p-1">
                <img
                  src={hero}
                  alt="Bankist logo"
                  className="h-10 w-10 object-contain"
                />
              </span>

              <span className="text-2xl font-extrabold tracking-tight">
                Bankist<span className="text-[#ffc532]">.</span>
              </span>
            </Link>
          </div>

          <div className="relative z-10 mt-10">
            <span className="inline-flex rounded-full border border-[#ffc532]/30 bg-[#ffc532]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#ffc532]">
              YOUR MONEY. YOUR FUTURE.
            </span>

            <h1 className="mt-6 max-w-md text-4xl font-extrabold leading-tight sm:text-5xl">
              Start your
              <span className="block text-[#ffc532]">
                banking journey.
              </span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-gray-300 sm:text-base">
              Create your Bankist account and enjoy a simple way to manage
              your balance, transfer money, track transactions, and explore
              banking services.
            </p>

            <div className="mt-9 space-y-4">
              {[
                'Easy and convenient account management',
                'Quick money transfers and transaction history',
                'Secure account access with your personal PIN',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffc532] text-sm font-bold text-[#172033]">
                    ✓
                  </span>
                  <p className="text-sm text-gray-200">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-12 border-t border-white/10 pt-6">
            <p className="text-xs text-gray-400">
              Bankist — Smart digital banking made simple.
            </p>
          </div>
        </section>

        {/* Registration Form */}
        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b58a13]">
                Create an account
              </p>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#172033]">
                Get started
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Enter your details below to open your Bankist account.
              </p>
            </div>

            {(validationMsg || error) && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {validationMsg || error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#172033]">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#172033]">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#172033]">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    className={`${inputClass} pr-20`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-[#172033]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-[#172033]">
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  required
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="pin" className="mb-2 block text-sm font-semibold text-[#172033]">
                  Transaction Security PIN
                </label>

                <div className="relative">
                  <input
                    id="pin"
                    type={showPin ? 'text' : 'password'}
                    name="pin"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    autoComplete="off"
                    placeholder="Enter 4 to 6 digits"
                    value={formData.pin}
                    onChange={handleChange}
                    className={`${inputClass} pr-20 tracking-[0.3em]`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-[#172033]"
                  >
                    {showPin ? 'Hide' : 'Show'}
                  </button>
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-400">
                  This PIN is used to authorize banking transactions.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-full bg-[#ffc532] px-6 py-3.5 text-sm font-extrabold text-[#172033] shadow-lg shadow-yellow-200/70 transition hover:-translate-y-0.5 hover:bg-[#e9b326] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating Your Account...' : 'Create Account →'}
              </button>
            </form>

            <div className="mt-7 text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-bold text-[#172033] underline decoration-[#ffc532] decoration-2 underline-offset-4 hover:text-[#b58a13]"
                >
                  Login here
                </Link>
              </p>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
              <span className="text-green-600">✓</span>
              Your account details are protected.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
