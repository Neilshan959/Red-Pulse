import type { UrgencyLevel } from '../types'

export interface UrgencyInfo {
  level: UrgencyLevel
  label: string
  remainingMs: number
  remainingText: string
  badgeClass: string
  dotClass: string
  priorityOrder: number
}

/**
 * Automatically calculates urgency from the required-by timestamp.
 * No manual urgency dropdown is allowed.
 * - Routine: > 24 hours remaining (Green)
 * - Urgent: 6–24 hours remaining (Orange)
 * - Emergency: 0–6 hours remaining (Red)
 * - Expired: required time has passed (Grey)
 */
export function calculateUrgency(
  requiredByIso: string,
  nowMs: number = Date.now()
): UrgencyInfo {
  const targetMs = new Date(requiredByIso).getTime()
  const remainingMs = targetMs - nowMs
  const hours = remainingMs / (1000 * 60 * 60)

  if (Number.isNaN(targetMs) || remainingMs <= 0) {
    return {
      level: 'expired',
      label: 'Expired',
      remainingMs,
      remainingText: 'Past required time',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
      dotClass: 'bg-slate-500',
      priorityOrder: 4,
    }
  }

  const totalMinutes = Math.floor(remainingMs / (1000 * 60))
  const days = Math.floor(totalMinutes / (60 * 24))
  const remHours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const remMinutes = totalMinutes % 60

  let remainingText = ''
  if (days > 0) {
    remainingText = `${days}d ${remHours}h remaining`
  } else if (remHours > 0) {
    remainingText = `${remHours}h ${remMinutes}m remaining`
  } else {
    remainingText = `${Math.max(1, remMinutes)}m remaining`
  }

  if (hours <= 6) {
    return {
      level: 'emergency',
      label: 'Emergency',
      remainingMs,
      remainingText,
      badgeClass: 'bg-red-50 text-[#a81d25] border-red-200',
      dotClass: 'bg-[#c62828]',
      priorityOrder: 1,
    }
  }

  if (hours <= 24) {
    return {
      level: 'urgent',
      label: 'Urgent',
      remainingMs,
      remainingText,
      badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
      dotClass: 'bg-orange-500',
      priorityOrder: 2,
    }
  }

  return {
    level: 'routine',
    label: 'Routine',
    remainingMs,
    remainingText,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
    priorityOrder: 3,
  }
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Invalid date'
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}
