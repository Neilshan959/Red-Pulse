import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  RequestStatusBadge,
} from '../../components/StatusBadges'
import { formatDateTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function RequestHistoryPage() {
  const { state } = useApp()
  const hospitalId = state.currentUser?.organizationId || 'hosp-1'
  const history = state.requests.filter(
    (r) =>
      r.hospitalId === hospitalId &&
      ['Fulfilled', 'Rejected', 'Cancelled', 'Expired'].includes(r.status)
  )

  return (
    <div>
      <PageHeader
        title="Request History"
        description="Completed, rejected, cancelled, and expired requests."
      />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Blood &amp; Component</th>
                <th className="px-5 py-3">Partner</th>
                <th className="px-5 py-3">Updated</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No historical requests yet.
                  </td>
                </tr>
              ) : (
                history.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-heading font-bold text-[#172b4d]">
                      {req.referenceCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <BloodGroupPill group={req.bloodGroup} />
                        <span className="text-xs text-slate-700">
                          {req.component} ({req.unitsRequired}u)
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {req.assignedBloodBankName || req.assignedHospitalName || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(req.updatedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <RequestStatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/hospital/requests/${req.id}`}
                        className="text-xs font-semibold text-[#c62828] hover:underline"
                      >
                        Summary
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
