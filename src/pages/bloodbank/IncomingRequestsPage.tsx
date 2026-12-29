import { useState } from 'react'
import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  LevelBadge,
  RequestStatusBadge,
  UrgencyBadge,
} from '../../components/StatusBadges'
import { calculateUrgency } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function IncomingRequestsPage() {
  const { state } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'
  const [search, setSearch] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('all')

  const list = state.requests
    .filter(
      (r) =>
        r.inquiries.some(
          (i) => i.targetType === 'blood_bank' && i.targetId === bbId
        ) || r.matchLevel === 1
    )
    .filter((r) =>
      urgencyFilter === 'all'
        ? true
        : calculateUrgency(r.requiredBy).level === urgencyFilter
    )
    .filter((r) =>
      `${r.referenceCode} ${r.hospitalName} ${r.bloodGroup} ${r.component}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort(
      (a, b) =>
        calculateUrgency(a.requiredBy).priorityOrder -
        calculateUrgency(b.requiredBy).priorityOrder
    )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incoming Blood Requests"
        description="Emergency requests (0–6 hours remaining) are automatically prioritized at the top."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, hospital, blood group..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
          />
        </div>
        <select
          value={urgencyFilter}
          onChange={(e) => setUrgencyFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
        >
          <option value="all">All Urgencies</option>
          <option value="emergency">Emergency (0–6h)</option>
          <option value="urgent">Urgent (6–24h)</option>
          <option value="routine">Routine (&gt;24h)</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Reference &amp; Hospital</th>
                <th className="px-5 py-3">Blood &amp; Component</th>
                <th className="px-5 py-3">Units</th>
                <th className="px-5 py-3">Auto Urgency</th>
                <th className="px-5 py-3">Level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No incoming requests match your filter.
                  </td>
                </tr>
              ) : (
                list.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-heading text-sm font-bold text-[#172b4d]">
                        {req.referenceCode}
                      </p>
                      <p className="text-xs text-slate-500">{req.hospitalName}</p>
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
                        to={`/blood-bank/requests/${req.id}`}
                        className="rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
                      >
                        Details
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
