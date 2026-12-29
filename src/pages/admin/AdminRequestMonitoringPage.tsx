import { useState } from 'react'
import { Search } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  LevelBadge,
  RequestStatusBadge,
  UrgencyBadge,
} from '../../components/StatusBadges'
import { calculateUrgency } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function AdminRequestMonitoringPage() {
  const { state } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const list = state.requests
    .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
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
        title="Blood Request Monitoring"
        description="Platform-wide monitoring of Level 1 and Level 2 requests sorted by automatic urgency."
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
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="Searching">Searching</option>
          <option value="Availability Found">Availability Found</option>
          <option value="Verification Pending">Verification Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Transfer Arranged">Transfer Arranged</option>
          <option value="Fulfilled">Fulfilled</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Hospital</th>
                <th className="px-5 py-3">Blood &amp; Units</th>
                <th className="px-5 py-3">Auto Urgency</th>
                <th className="px-5 py-3">Level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Inquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-heading font-bold text-[#172b4d]">
                    {req.referenceCode}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    {req.hospitalName}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <BloodGroupPill group={req.bloodGroup} />
                      <span className="text-xs text-slate-700">
                        {req.unitsRequired}u · {req.component}
                      </span>
                    </div>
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
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {req.inquiries.length} sent
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
