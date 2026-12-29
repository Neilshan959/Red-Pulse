import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, ShieldCheck, ShieldAlert } from 'lucide-react'
import { calculateUrgency } from '../lib/urgency'
import type { BloodGroup, RequestStatus, VerificationStatus } from '../types'

export function UrgencyBadge({
  requiredBy,
  showRemaining = true,
}: {
  requiredBy: string
  showRemaining?: boolean
}) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000)
    return () => clearInterval(id)
  }, [])

  const info = calculateUrgency(requiredBy, nowMs)

  return (
    <div className="inline-flex flex-col items-start gap-0.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.badgeClass}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${info.dotClass}`} />
        {info.label}
      </span>
      {showRemaining && (
        <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {info.remainingText}
        </span>
      )}
    </div>
  )
}

const REQUEST_STATUS_STYLES: Record<RequestStatus, string> = {
  Searching: 'bg-blue-50 text-blue-800 border-blue-200',
  'Availability Found': 'bg-cyan-50 text-cyan-800 border-cyan-200',
  'Verification Pending': 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Transfer Arranged': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Fulfilled: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Rejected: 'bg-red-50 text-[#a81d25] border-red-200',
  Unresolved: 'bg-orange-50 text-orange-800 border-orange-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-300',
  Expired: 'bg-slate-100 text-slate-600 border-slate-300',
}

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${REQUEST_STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <ShieldCheck className="h-3.5 w-3.5" />
        Verified
      </span>
    )
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        <AlertTriangle className="h-3.5 w-3.5" />
        Pending Review
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-[#a81d25]">
      <ShieldAlert className="h-3.5 w-3.5" />
      {status === 'rejected' ? 'Rejected' : 'Suspended'}
    </span>
  )
}

export function BloodGroupPill({ group }: { group: BloodGroup }) {
  return (
    <span className="inline-flex h-8 min-w-[2.5rem] items-center justify-center rounded-lg bg-[#c62828]/10 px-2 font-heading text-xs font-extrabold text-[#a81d25] border border-[#c62828]/20">
      {group}
    </span>
  )
}

export function LevelBadge({ level }: { level: 1 | 2 | null }) {
  if (!level) return null
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
        level === 1
          ? 'bg-[#172b4d]/10 text-[#172b4d]'
          : 'bg-purple-50 text-purple-800 border border-purple-200'
      }`}
    >
      {level === 1 ? 'Level 1 · Blood Bank' : 'Level 2 · Hospital Network'}
    </span>
  )
}

export function InventoryConfidenceBadge({ confirmed }: { confirmed: boolean }) {
  return confirmed ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
      <CheckCircle2 className="h-3 w-3" />
      Staff Confirmed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-800">
      <AlertTriangle className="h-3 w-3" />
      Reported · Needs Confirmation
    </span>
  )
}

export function DemoNoticeBanner() {
  return (
    <div className="border-b border-amber-200/80 bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
      <span className="font-semibold">Simulated Prototype:</span> Using fictional demo data persisted locally in your browser. Not connected to a live medical backend or Supabase yet.
    </div>
  )
}
