import { useState } from 'react'
import { Droplet, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { DemoNoticeBanner } from '../components/StatusBadges'
import { useApp } from '../services/appContext'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact' },
]

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { state } = useApp()

  const workspacePath = state.currentUser
    ? state.currentUser.role === 'blood_bank'
      ? '/blood-bank/dashboard'
      : `/${state.currentUser.role}/dashboard`
    : null

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-[#172b4d]">
      {state.settings.demoBannerEnabled && <DemoNoticeBanner />}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c62828] text-white shadow-xs">
              <Droplet className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading text-lg font-extrabold tracking-tight text-[#172b4d]">
                RED<span className="text-[#c62828]">PULSE</span>
              </span>
              <span className="block text-[10px] font-medium tracking-wider text-slate-500 uppercase leading-none">
                Blood Coordination
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-[#c62828]'
                      : 'text-[#172b4d]/80 hover:text-[#c62828]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {workspacePath ? (
              <Link
                to={workspacePath}
                className="rounded-lg bg-[#172b4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#172b4d]/90 transition-colors"
              >
                Open Workspace
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#172b4d] hover:bg-slate-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[#c62828] px-4 py-2 text-sm font-semibold text-white hover:bg-[#a81d25] transition-colors"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-lg p-2 text-[#172b4d] hover:bg-slate-100 md:hidden cursor-pointer"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-semibold ${
                      isActive
                        ? 'bg-red-50 text-[#c62828]'
                        : 'text-[#172b4d] hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {workspacePath ? (
                  <Link
                    to={workspacePath}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-[#172b4d] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Open Workspace
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-[#172b4d]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg bg-[#c62828] px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-[#172b4d] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c62828] text-white">
                <Droplet className="h-4 w-4" />
              </div>
              <span className="font-heading text-lg font-extrabold tracking-tight">
                RED<span className="text-red-400">PULSE</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              A healthcare coordination prototype connecting hospitals with verified blood banks and voluntary donors across India. Built for rapid visibility without compromising verification or privacy.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Fictional student hackathon prototype &middot; Not for real clinical use.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-xs font-bold tracking-wider text-slate-300 uppercase">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li><Link to="/about" className="hover:text-white">About REDPULSE</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/faqs" className="hover:text-white">FAQs</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-xs font-bold tracking-wider text-slate-300 uppercase">
              Access
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li><Link to="/login" className="hover:text-white">Demo Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Create Account</Link></li>
              <li><Link to="/register?role=hospital" className="hover:text-white">Hospital Registration</Link></li>
              <li><Link to="/register?role=blood_bank" className="hover:text-white">Blood Bank Registration</Link></li>
              <li><Link to="/register?role=donor" className="hover:text-white">Donor Registration</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} REDPULSE Prototype. Simulated frontend ready for future Supabase integration.
        </div>
      </footer>
    </div>
  )
}
