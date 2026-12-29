import { useMemo, useState } from 'react'
import { Building2, Clock, MapPin, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  InventoryConfidenceBadge,
  VerificationBadge,
} from '../../components/StatusBadges'
import { calculateDistanceKm } from '../../lib/indiaLocations'
import { formatRelativeTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'
import {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  type BloodComponent,
  type BloodGroup,
} from '../../types'

export function SearchBloodBanksPage() {
  const { state, sendInquiry } = useApp()
  const hospital =
    state.hospitals.find((h) => h.id === state.currentUser?.organizationId) ||
    state.hospitals[0]

  const [bloodGroup, setBloodGroup] = useState<BloodGroup | 'ALL'>('ALL')
  const [component, setComponent] = useState<BloodComponent | 'ALL'>('ALL')
  const [minUnits, setMinUnits] = useState(1)
  const [selectedRequestId, setSelectedRequestId] = useState<string>(
    state.requests.find((r) => !['Fulfilled', 'Cancelled'].includes(r.status))?.id || ''
  )
  const [sentTo, setSentTo] = useState<Record<string, boolean>>({})

  const results = useMemo(() => {
    const verifiedBanks = state.bloodBanks.filter(
      (b) => b.verificationStatus === 'verified'
    )
    return verifiedBanks
      .map((bank) => {
        const items = state.inventory.filter(
          (i) =>
            i.bloodBankId === bank.id &&
            (bloodGroup === 'ALL' || i.bloodGroup === bloodGroup) &&
            (component === 'ALL' || i.component === component) &&
            i.unitsAvailable >= minUnits
        )
        const distanceKm = hospital
          ? calculateDistanceKm(
              hospital.location.lat,
              hospital.location.lng,
              bank.location.lat,
              bank.location.lng
            )
          : 0
        return { bank, items, distanceKm }
      })
      .filter((entry) => entry.items.length > 0)
      .sort((a, b) => a.distanceKm - b.distanceKm)
  }, [state.bloodBanks, state.inventory, bloodGroup, component, minUnits, hospital])

  const openRequests = state.requests.filter(
    (r) => r.hospitalId === hospital?.id && !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
  )

  return (
    <div>
      <PageHeader
        title="Find Blood Banks (Level 1 Search)"
        description="Only verified blood banks are displayed. Reported stock requires manual staff confirmation before transfer."
        actions={
          <Link
            to="/hospital/network"
            className="inline-flex items-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3.5 py-2 text-xs font-semibold text-purple-800 hover:bg-purple-100"
          >
            <Building2 className="h-4 w-4" />
            Level 2: Hospital Network Fallback
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup | 'ALL')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              <option value="ALL">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Component</label>
            <select
              value={component}
              onChange={(e) => setComponent(e.target.value as BloodComponent | 'ALL')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              <option value="ALL">All Components</option>
              {BLOOD_COMPONENTS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Min Reported Units</label>
            <input
              type="number"
              min={1}
              value={minUnits}
              onChange={(e) => setMinUnits(Math.max(1, Number(e.target.value)))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Attach Inquiry to Request</label>
            <select
              value={selectedRequestId}
              onChange={(e) => setSelectedRequestId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              {openRequests.length === 0 ? (
                <option value="">No open requests</option>
              ) : (
                openRequests.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.referenceCode} · {r.bloodGroup} ({r.unitsRequired}u)
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-6 space-y-4">
        {results.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-heading text-base font-bold text-[#172b4d]">
              No Level 1 verified blood banks match your filter
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Try broadening your filters or escalate strictly to Level 2 Hospital Network fallback.
            </p>
            <Link
              to="/hospital/network"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#172b4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
            >
              Search Level 2 Hospital Network
            </Link>
          </div>
        ) : (
          results.map(({ bank, items, distanceKm }) => (
            <div
              key={bank.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-lg font-bold text-[#172b4d]">
                      {bank.name}
                    </h2>
                    <VerificationBadge status={bank.verificationStatus} />
                    {bank.is24x7 && (
                      <span className="rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                        24x7
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#c62828]" />
                      {bank.location.city}, {bank.location.state} ·{' '}
                      <strong className="text-[#172b4d]">{distanceKm} km</strong> away
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      Last updated {formatRelativeTime(bank.lastInventoryUpdate)}
                    </span>
                    <span>License: {bank.licenseNo}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!selectedRequestId || sentTo[bank.id]}
                  onClick={() => {
                    if (!selectedRequestId) return
                    sendInquiry(
                      selectedRequestId,
                      'blood_bank',
                      bank.id,
                      bank.name,
                      1
                    )
                    setSentTo((prev) => ({ ...prev, [bank.id]: true }))
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25] disabled:bg-emerald-700 disabled:opacity-90 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sentTo[bank.id] ? 'Inquiry Sent' : 'Send Level 1 Inquiry'}
                </button>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BloodGroupPill group={item.bloodGroup} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#172b4d]">
                          {item.component}
                        </p>
                        <div className="mt-1">
                          <InventoryConfidenceBadge confirmed={item.confirmedByStaff} />
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-heading text-base font-extrabold text-[#172b4d]">
                        {item.unitsAvailable}
                      </p>
                      <p className="text-[10px] text-slate-500">units</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
