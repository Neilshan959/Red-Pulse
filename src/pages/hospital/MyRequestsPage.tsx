import { useState } from 'react'
import { PlusCircle, Search } from 'lucide-react'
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

export function MyRequestsPage() {
  const { state } = useApp()
  const hospitalId = state.currentUser?.organizationId || 'hosp-1'
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const rows = state.requests
    .filter((r) => r.hospitalId === hospitalId)
    .filter(
      (r) =>
        (statusFilter === 'ALL' || r.status === statusFilter) &&
        (r.referenceCode.toLowerCase().includes(query.toLowerCase()) ||
          r.bloodGroup.toLowerCase().includes(query.toLowerCase()) ||
          r.component.toLowerCase().includes(query.toLowerCase()) ||
          r.patientReference.toLowerCase().includes(query.toLowerCase()))
    )
    .sort(
      (a, b) =>
        calculateUrgency(a.requiredBy).priorityOrder -
        calculateUrgency(b.requiredBy).priorityOrder
    )

  return (
    <div>
      <PageHeader
        title="My Blood Requests"
        description="All requests sorted with Emergency priority first."
        actions={
          <Link
            to="/hospital/create-request"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25]"
          >
            <PlusCircle className="h-4 w-4" />
            New Request
          </Link>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference, blood group, component..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#c62828] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {[
            'Searching',
            'Availability Found',
            'Verification Pending',
            'Confirmed',
            'Transfer Arranged',
            'Fulfilled',
            'Rejected',
            'Unresolved',
            'Cancelled',
            'Expired',
          ].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Requirement</th>
                <th className="px-5 py-3">Auto Urgency</th>
                <th className="px-5 py-3">Level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-heading font-bold text-[#172b4d]">{req.referenceCode}</p>
                    <p className="text-xs text-slate-500">{req.patientReference}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <BloodGroupPill group={req.bloodGroup} />
                      <div>
                        <p className="text-xs font-semibold text-[#172b4d]">{req.component}</p>
                        <p className="text-xs text-slate-500">{req.unitsRequired} unit(s)</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5"><UrgencyBadge requiredBy={req.requiredBy} /></td>
                  <td className="px-5 py-3.5"><LevelBadge level={req.matchLevel} /></td>
                  <td className="px-5 py-3.5"><RequestStatusBadge status={req.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      to={`/hospital/requests/${req.id}`}
                      className="rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
                    >
                      Open
                    </Link>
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
