import { useState } from 'react'
import {
  Bell,
  Droplet,
  LogOut,
  Menu,
  RotateCcw,
  ShieldAlert,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { DemoNoticeBanner, VerificationBadge } from '../components/StatusBadges'
import { useApp } from '../services/appContext'
import type { UserRole } from '../types'

export interface SidebarItem {
  to: string
  label: string
  icon: LucideIcon
  badge?: number
}

interface WorkspaceLayoutProps {
  allowedRole: UserRole
  workspaceTitle: string
  items: SidebarItem[]
  notificationsPath: string
}

export function WorkspaceLayout({
  allowedRole,
  workspaceTitle,
  items,
  notificationsPath,
}: WorkspaceLayoutProps) {
  const { state, logout, resetDemoData } = useApp()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Strict role isolation in frontend (real security requires backend RLS)
  if (!state.currentUser) {
    return <Navigate to="/login" replace />
  }
  if (state.currentUser.role !== allowedRole) {
    const homeForRole =
      state.currentUser.role === 'blood_bank'
        ? '/blood-bank/dashboard'
        : `/${state.currentUser.role}/dashboard`
    return <Navigate to={homeForRole} replace />
  }

  const unreadCount = state.notifications.filter(
    (n) => !n.read && (n.role === allowedRole || n.role === 'all')
  ).length

  const isUnverifiedInstitution =
    (allowedRole === 'hospital' || allowedRole === 'blood_bank') &&
    state.currentUser.verificationStatus !== 'verified'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#172b4d] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c62828] text-white">
            <Droplet className="h-5 w-5" />
          </div>
          <div>
            <span className="font-heading text-base font-extrabold tracking-tight">
              RED<span className="text-red-400">PULSE</span>
            </span>
            <span className="block text-[10px] font-semibold tracking-wider text-slate-300 uppercase leading-tight">
              {workspaceTitle}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#c62828] text-white shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <div className="rounded-lg bg-white/5 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {state.currentUser.name}
          </p>
          <p className="truncate text-[11px] text-slate-300">
            {state.currentUser.organizationName || state.currentUser.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemoData()
            navigate('/login')
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-[#172b4d]">
      {state.settings.demoBannerEnabled && <DemoNoticeBanner />}

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#172b4d]/50 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-64 max-w-[85vw] h-full shadow-xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-[#172b4d] hover:bg-slate-100 lg:hidden cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2.5">
                <span className="font-heading text-sm font-bold text-[#172b4d]">
                  {workspaceTitle}
                </span>
                <VerificationBadge status={state.currentUser.verificationStatus} />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to={notificationsPath}
                className="relative rounded-lg border border-slate-200 p-2 text-[#172b4d] hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#c62828] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to="/"
                className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#172b4d] hover:bg-slate-50 sm:inline-flex"
              >
                Public Site
              </Link>
            </div>
          </header>

          {isUnverifiedInstitution && (
            <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 sm:px-6">
              <div className="flex items-start gap-2.5 text-xs text-amber-900">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p>
                  <span className="font-bold">Verification Pending:</span> Your institutional account is awaiting Admin review. Restricted institutional actions remain limited until verified. (Tip: you can switch to Admin demo login to approve it.)
                </p>
              </div>
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
