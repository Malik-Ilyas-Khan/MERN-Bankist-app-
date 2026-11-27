
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f8f9fc] text-[#172033]">
      <main>
        <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-12 lg:grid-cols-2 lg:px-10 lg:pb-28 lg:pt-20">

          
          <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-yellow-200/30 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-200 bg-yellow-50 px-4 py-2 text-xs font-bold text-[#9a700c]">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              YOUR SMARTER BANKING EXPERIENCE
            </div>

            <h1 className="max-w-xl text-5xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Welcome to
              <span className="block text-[#dca719]">Bankist.</span>
              Banking made simple.
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-gray-500 sm:text-lg">
              Your money. Your future. Your control.
              Experience a smarter way to manage your finances,
              transfer money, track transactions, and manage your
              banking activities — all in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/signup"
                className="rounded-full bg-[#ffc532] px-8 py-4 text-sm font-bold text-[#172033] shadow-lg shadow-yellow-200 transition hover:-translate-y-1 hover:bg-[#e9b326]"
              >
                Open Your Account →
              </Link>

              <Link
                to="/login"
                className="rounded-full border border-gray-300 bg-white px-8 py-4 text-sm font-bold text-[#172033] transition hover:border-[#ffc532] hover:bg-yellow-50"
              >
                Login to Bankist
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 text-xs font-medium text-gray-500">
              <span className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Secure Banking
              </span>
              <span className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Easy Transfers
              </span>
              <span className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Simple Management
              </span>
            </div>
          </div>

          {/* Banking Dashboard Preview */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-yellow-200/50 blur-3xl" />

            <div className="relative rounded-[2rem] bg-[#172033] p-5 shadow-2xl shadow-slate-300 sm:p-7">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Welcome to your</p>
                  <h2 className="mt-1 text-xl font-bold text-white">
                    Banking Overview
                  </h2>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffc532] text-lg font-bold text-[#172033]">
                  B
                </div>
              </div>

              {/* Balance Card */}
              <div className="mt-7 rounded-2xl bg-gradient-to-br from-[#ffc532] to-[#e5a900] p-6 text-[#172033]">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    Available Balance
                  </span>
                  <span className="text-xl">◈</span>
                </div>

                <h3 className="mt-4 text-4xl font-extrabold">
                  $24,850.00
                </h3>

                <div className="mt-7 flex items-center justify-between text-xs font-semibold">
                  <span>BANKIST ACCOUNT</span>
                  <span>•••• 4829</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-7">
                <h3 className="text-sm font-bold text-white">
                  Quick Actions
                </h3>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    { icon: '↗', label: 'Transfer' },
                    { icon: '+', label: 'Deposit' },
                    { icon: '▤', label: 'History' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-white/5 p-4 text-center"
                    >
                      <div className="text-2xl text-[#ffc532]">
                        {item.icon}
                      </div>
                      <p className="mt-2 text-xs font-medium text-gray-300">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity Preview */}
              <div className="mt-7 rounded-2xl bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#172033]">
                    Recent Activity
                  </h3>
                  <span className="text-xs font-semibold text-[#c18d0c]">
                    Overview
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-lg text-green-600">
                        ↓
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#172033]">
                          Money Received
                        </p>
                        <p className="mt-1 text-[10px] text-gray-400">
                          Account deposit
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-green-600">
                      +$500
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-lg text-red-500">
                        ↑
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#172033]">
                          Money Transfer
                        </p>
                        <p className="mt-1 text-[10px] text-gray-400">
                          Recent payment
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-red-500">
                      -$120
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating security badge */}
              <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-xl bg-white p-4 shadow-xl sm:flex">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-xl text-green-600">
                  ✓
                </span>
                <div>
                  <p className="text-xs font-bold text-[#172033]">
                    Secure Banking
                  </p>
                  <p className="text-[10px] text-gray-400">
                    Your security matters
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-white px-6 py-20 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#c18d0c]">
                Everything in one place
              </p>
              <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                Banking designed around you
              </h2>
              <p className="mt-4 text-sm leading-7 text-gray-500">
                Enjoy the essential banking tools you need with a
                simple and user-friendly experience.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: '↗',
                  title: 'Fast Money Transfers',
                  description:
                    'Transfer money easily and manage your payments from one convenient place.',
                },
                {
                  icon: '▤',
                  title: 'Transaction History',
                  description:
                    'Keep track of your deposits, withdrawals, and transfers whenever you need.',
                },
                {
                  icon: '◈',
                  title: 'Smart Loan Management',
                  description:
                    'Explore loan requests and monitor your loan activity with ease.',
                },
                {
                  icon: '⌂',
                  title: 'Personal Dashboard',
                  description:
                    'Get a clear overview of your account balance and banking activities.',
                },
                {
                  icon: '♧',
                  title: 'Account Control',
                  description:
                    'Manage your personal banking account and important account details.',
                },
                {
                  icon: '✓',
                  title: 'Security First',
                  description:
                    'Use password protection and a transaction PIN for additional account security.',
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-gray-100 bg-[#f8f9fc] p-7 transition duration-300 hover:-translate-y-2 hover:border-yellow-200 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-2xl font-bold text-[#b8870d]">
                    {feature.icon}
                  </div>

                  <h3 className="mt-6 text-lg font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section id="about" className="px-6 py-20 lg:px-10">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#172033] px-7 py-14 text-center sm:px-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffc532]">
              Start your journey today
            </p>

            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold text-white sm:text-5xl">
              Take control of your money with Bankist.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400">
              Create your account and experience a simpler way
              to manage your everyday banking.
            </p>

            <Link
              to="/signup"
              className="mt-8 inline-flex rounded-full bg-[#ffc532] px-9 py-4 text-sm font-bold text-[#172033] transition hover:bg-[#e9b326]"
            >
              Create Your Free Account →
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="security" className="border-t border-gray-200 bg-white px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link to="/" className="text-xl font-extrabold">
            Bankist<span className="text-[#e5ad20]">.</span>
          </Link>

          <p className="text-center text-xs text-gray-500">
            © {new Date().getFullYear()} Bankist. All rights reserved.
          </p>

          <div className="flex gap-5 text-xs font-medium text-gray-500">
            <Link to="/login" className="hover:text-[#c18d0c]">
              Login
            </Link>
            <Link to="/signup" className="hover:text-[#c18d0c]">
              Sign Up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
