import { Bell, CheckCheck, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../services/appContext'
import { formatRelativeTime } from '../lib/urgency'
import type { UserRole } from '../types'
import { PageHeader } from './PageHeader'

export function NotificationsView({ role }: { role: UserRole }) {
  const { state, markNotificationRead, markAllNotificationsRead } = useApp()
  const items = state.notifications.filter(
    (n) => n.role === role || n.role === 'all'
  )
  const unread = items.filter((n) => !n.read).length

  const iconFor = (type: string) => {
    if (type === 'emergency') return <AlertTriangle className="h-5 w-5 text-[#c62828]" />
    if (type === 'warning') return <AlertTriangle className="h-5 w-5 text-amber-600" />
    if (type === 'success') return <CheckCircle2 className="h-5 w-5 text-emerald-600" />
    return <Info className="h-5 w-5 text-[#172b4d]" />
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        description={`${unread} unread notification${unread === 1 ? '' : 's'} (simulated demo alerts).`}
        actions={
          unread > 0 && (
            <button
              onClick={() => markAllNotificationsRead(role)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#172b4d] hover:bg-slate-50 cursor-pointer"
            >
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </button>
          )
        }
      />

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <Bell className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-[#172b4d]">No notifications yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Updates from requests, inventory, and appointments will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                n.read
                  ? 'border-slate-200 bg-white'
                  : 'border-[#c62828]/25 bg-red-50/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">{iconFor(n.type)}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-heading text-sm font-bold text-[#172b4d]">
                      {n.title}
                    </p>
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-[#c62828]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">{n.message}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {formatRelativeTime(n.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-center">
                {n.link && (
                  <Link
                    to={n.link}
                    className="rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
                  >
                    View
                  </Link>
                )}
                {!n.read && (
                  <button
                    onClick={() => markNotificationRead(n.id)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
