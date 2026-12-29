import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  PlusCircle,
  Search,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import {
  BloodGroupPill,
  LevelBadge,
  RequestStatusBadge,
  UrgencyBadge,
} from '../../components/StatusBadges'
import { calculateUrgency } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function HospitalDashboard() {
  const { state } = useApp()
  const hospitalId = state.currentUser?.organizationId || 'hosp-1'
  const myRequests = state.requests.filter((r) => r.hospitalId === hospitalId)
  const active = myRequests.filter(
    (r) => !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
  )
  const emergencyCount = active.filter(
    (r) => calculateUrgency(r.requiredBy).level === 'emergency'
  ).length
  const fulfilledCount = myRequests.filter((r) => r.status === 'Fulfilled').length
  const verifiedBanks = state.bloodBanks.filter(
    (b) => b.verificationStatus === 'verified'
  ).length

  const sortedActive = [...active].sort(
    (a, b) =>
      calculateUrgency(a.requiredBy).priorityOrder -
      calculateUrgency(b.requiredBy).priorityOrder
  )

  return (
    <div>
      <PageHeader
        title="Hospital Dashboard"
        description={
          state.currentUser?.organizationName || 'Aster City Medical Centre'
        }
        actions={
          <>
            <Link
              to="/hospital/search-banks"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#172b4d] hover:bg-slate-50"
            >
              <Search className="h-4 w-4" />
              Find Blood Banks
            </Link>
            <Link
              to="/hospital/create-request"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25]"
            >
              <PlusCircle className="h-4 w-4" />
              Create Blood Request
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Active Requests"
          value={active.length}
          subtitle="Awaiting match or transfer"
          icon={Activity}
          tone="navy"
        />
        <StatCard
          title="Emergency (0–6h)"
          value={emergencyCount}
          subtitle="Auto-prioritized at top"
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          title="Verified Blood Banks"
          value={verifiedBanks}
          subtitle="Eligible for Level 1 search"
          icon={Building2}
          tone="amber"
        />
        <StatCard
          title="Fulfilled Requests"
          value={fulfilledCount}
          subtitle="Confirmed by hospital"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-heading text-base font-bold text-[#172b4d]">
              Active Blood Requests (Emergency First)
            </h2>
            <p className="text-xs text-slate-500">
              Urgency updates automatically from the required-by date and time.
            </p>
          </div>
          <Link
            to="/hospital/requests"
            className="text-xs font-semibold text-[#c62828] hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Blood &amp; Component</th>
                <th className="px-5 py-3">Units</th>
                <th className="px-5 py-3">Auto Urgency</th>
                <th className="px-5 py-3">Level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedActive.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                    No active blood requests. Create a new request to begin Level 1 matching.
                  </td>
                </tr>
              ) : (
                sortedActive.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-heading text-sm font-bold text-[#172b4d]">
                        {req.referenceCode}
                      </p>
                      <p className="text-xs text-slate-500">{req.patientReference}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <BloodGroupPill group={req.bloodGroup} />
                        <span className="text-xs font-medium text-slate-700">
                          {req.component}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#172b4d]">
                      {req.unitsRequired}
                    </td>
                    <td className="px-5 py-3.5">
                      <UrgencyBadge requiredBy={req.requiredBy} />
                    </td>
                    <td className="px-5 py-3.5">
                      <LevelBadge level={req.matchLevel} />
                    </td>
                    <td className="px-5 py-3.5">
                      <RequestStatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/hospital/requests/${req.id}`}
                        className="rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
                      >
                        Track
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
