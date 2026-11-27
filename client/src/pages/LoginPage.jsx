
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearAuthError } from '../features/auth/authSlice';
import hero from '../assets/hero.png';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.auth
  );

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }

    return () => dispatch(clearAuthError());
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await dispatch(loginUser(formData));

    if (loginUser.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-[#172033] outline-none transition placeholder:text-gray-400 focus:border-[#ffc532] focus:bg-white focus:ring-2 focus:ring-[#ffc532]/20';

  return (
    <main className="min-h-[calc(100vh-76px)] bg-[#f5f7fa] px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70 lg:grid-cols-2">

        {/* Left Welcome Panel */}
        <section className="relative flex min-h-[320px] flex-col justify-between overflow-hidden bg-[#172033] p-8 text-white sm:p-10 lg:min-h-[760px] lg:p-12">

          {/* Background Effects */}
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ffc532]/15 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#39b385]/15 blur-3xl" />

          {/* Logo */}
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

          {/* Welcome Content */}
          <div className="relative z-10 mt-10">
            <span className="inline-flex rounded-full border border-[#ffc532]/30 bg-[#ffc532]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#ffc532]">
              WELCOME BACK
            </span>

            <h1 className="mt-6 max-w-md text-4xl font-extrabold leading-tight sm:text-5xl">
              Your money.
              <span className="block text-[#ffc532]">
                Your future.
              </span>
              Your control.
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-gray-300 sm:text-base">
              Welcome back to Bankist. Access your account and enjoy
              a simple way to manage your balance, transfer money,
              track transactions, and explore banking services.
            </p>

            {/* Benefits */}
            <div className="mt-9 space-y-4">
              {[
                'Easy and convenient account management',
                'Quick and secure money transfers',
                'Track your transactions and balance',
                'Stay in control of your finances',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffc532] text-sm font-bold text-[#172033]">
                    ✓
                  </span>

                  <p className="text-sm text-gray-200">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 mt-12 border-t border-white/10 pt-6">
            <p className="text-xs text-gray-400">
              Bankist — Smart digital banking made simple.
            </p>
          </div>
        </section>

        {/* Right Login Form */}
        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">

            {/* Form Heading */}
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b58a13]">
                Account Login
              </p>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#172033]">
                Welcome Back!
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Enter your email and password to access your Bankist account.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#172033]"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#172033]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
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

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-full bg-[#ffc532] px-6 py-3.5 text-sm font-extrabold text-[#172033] shadow-lg shadow-yellow-200/70 transition hover:-translate-y-0.5 hover:bg-[#e9b326] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing In...' : 'Login to Your Account →'}
              </button>
            </form>

            {/* Signup Link */}
            <div className="mt-7 text-center">
              <p className="text-sm text-gray-500">
                Don't have an account?{' '}
                <Link
                  to="/signup"
                  className="font-bold text-[#172033] underline decoration-[#ffc532] decoration-2 underline-offset-4 hover:text-[#b58a13]"
                >
                  Create an Account
                </Link>
              </p>
            </div>

            {/* Security Footer */}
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
