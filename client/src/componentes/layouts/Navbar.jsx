
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../features/auth/authSlice';
import hero from '../../assets/hero.png';

export default function Navbar({ onOpenProfile }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHomePage = location.pathname === '/';

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleLogout = async () => {
    closeMobileMenu();
    await dispatch(logoutUser());
    navigate('/login');
  };

  const navLinkClass = (path) =>
    `rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
      location.pathname === path
        ? 'bg-[#172033] text-[#ffc532] shadow-sm'
        : 'text-[#536078] hover:bg-[#fff7df] hover:text-[#172033]'
    }`;

  const publicLinks = [
    { label: 'Features', href: '/#features' },
    { label: 'About', href: '/#about' },
    { label: 'Security', href: '/#security' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/70 bg-[#ffffff]/95 shadow-sm backdrop-blur-xl">

      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">

        {/* BRAND */}
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="group flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#172033] p-1.5 shadow-md transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
            <img
              src={hero}
              alt="Bankist Logo"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-col">
            <span className="text-[23px] font-extrabold leading-none tracking-tight text-[#172033]">
              Bankist<span className="text-[#dca719]">.</span>
            </span>

            <span className="mt-1.5 text-[9px] font-bold tracking-[2px] text-gray-400">
              SMART BANKING
            </span>
          </div>
        </Link>

        {/* PUBLIC DESKTOP NAVIGATION */}
        {!isAuthenticated && (
          <>
            <div className="hidden items-center gap-8 lg:flex">
              {publicLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm font-semibold text-[#536078] transition-colors duration-200 hover:text-[#dca719]"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <Link
                to="/login"
                className="rounded-full px-5 py-2.5 text-sm font-bold text-[#172033] transition hover:bg-gray-100"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="group flex items-center gap-2 rounded-full bg-[#ffc532] px-6 py-3 text-sm font-extrabold text-[#172033] shadow-md shadow-yellow-200/60 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#e9b326] hover:shadow-lg"
              >
                Open Account
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </>
        )}

        {/* AUTHENTICATED DESKTOP NAVIGATION */}
        {isAuthenticated && (
          <div className="hidden items-center gap-1 lg:flex">
            <Link to="/dashboard" className={navLinkClass('/dashboard')}>
              Dashboard
            </Link>

            <Link to="/transactions" className={navLinkClass('/transactions')}>
              Transactions
            </Link>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="rounded-xl bg-[#fff2c7] px-4 py-2.5 text-sm font-bold text-[#8b6500] transition hover:bg-[#ffe6a0]"
              >
                Admin Panel
              </Link>
            )}

            <div className="mx-2 h-8 w-px bg-gray-200" />

            <button
              type="button"
              onClick={onOpenProfile}
              className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-[#172033] transition hover:border-[#ffc532] hover:bg-[#fffaf0]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fff0bf] text-xs font-extrabold text-[#172033]">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
              Profile
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="ml-1 rounded-full bg-[#172033] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#263751]"
            >
              Logout
            </button>
          </div>
        )}

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-xl font-bold text-[#172033] shadow-sm transition hover:border-[#ffc532] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </nav>

      {/* PUBLIC MOBILE MENU */}
      {!isAuthenticated && mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white px-5 py-5 shadow-lg lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">

            {publicLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={closeMobileMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-[#536078] transition hover:bg-[#fff8e7] hover:text-[#172033]"
              >
                {item.label}
              </a>
            ))}

            <div className="my-1 border-t border-gray-100" />

            <Link
              to="/login"
              onClick={closeMobileMenu}
              className="rounded-full border border-gray-200 py-3 text-center text-sm font-bold text-[#172033] transition hover:bg-gray-50"
            >
              Login
            </Link>

            <Link
              to="/signup"
              onClick={closeMobileMenu}
              className="rounded-full bg-[#ffc532] py-3 text-center text-sm font-extrabold text-[#172033] shadow-md transition hover:bg-[#e9b326]"
            >
              Open Your Account →
            </Link>
          </div>
        </div>
      )}

      {/* AUTHENTICATED MOBILE MENU */}
      {isAuthenticated && mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-5 shadow-lg lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">

            <div className="mb-3 flex items-center gap-3 rounded-2xl bg-[#172033] p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffc532] text-lg font-extrabold text-[#172033]">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  {user?.name || 'Welcome'}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {user?.role || 'User'} Account
                </p>
              </div>
            </div>

            <Link
              to="/dashboard"
              onClick={closeMobileMenu}
              className={navLinkClass('/dashboard')}
            >
              Dashboard
            </Link>

            <Link
              to="/transfer"
              onClick={closeMobileMenu}
              className={navLinkClass('/transfer')}
            >
              Transfer Money
            </Link>

            <Link
              to="/transactions"
              onClick={closeMobileMenu}
              className={navLinkClass('/transactions')}
            >
              Transaction History
            </Link>

            <Link
              to="/loan"
              onClick={closeMobileMenu}
              className={navLinkClass('/loan')}
            >
              Loans
            </Link>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={closeMobileMenu}
                className="rounded-xl bg-[#fff2c7] px-4 py-3 text-sm font-bold text-[#8b6500]"
              >
                Admin Panel
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                onOpenProfile?.();
              }}
              className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#536078] transition hover:bg-gray-100"
            >
              Account Profile
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 rounded-xl bg-[#172033] px-4 py-3 text-left text-sm font-bold text-white transition hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      )}

    </header>
  );
}
