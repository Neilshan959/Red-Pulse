import { Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  RequestStatusBadge,
  UrgencyBadge,
} from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'

export function TransferCoordinationPage() {
  const { state, updateRequestStatus } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'

  const transfers = state.requests.filter(
    (r) =>
      r.assignedBloodBankId === bbId &&
      ['Confirmed', 'Transfer Arranged', 'Fulfilled'].includes(r.status)
  )

  return (
    <div>
      <PageHeader
        title="Transfer Coordination"
        description="Coordinate cold-chain dispatch for confirmed requests. Only the requesting hospital can mark a request Fulfilled."
      />

      <div className="space-y-4">
        {transfers.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <Truck className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-[#172b4d]">
              No confirmed transfers yet
            </p>
          </div>
        ) : (
          transfers.map((req) => (
            <div
              key={req.id}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between shadow-xs"
            >
              <div className="flex items-center gap-3">
                <BloodGroupPill group={req.bloodGroup} />
                <div>
                  <p className="font-heading text-sm font-bold text-[#172b4d]">
                    {req.referenceCode} · {req.hospitalName}
                  </p>
                  <p className="text-xs text-slate-600">
                    {req.component} · {req.unitsRequired} unit(s) · {req.location.city}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <UrgencyBadge requiredBy={req.requiredBy} />
                <RequestStatusBadge status={req.status} />
                {req.status === 'Confirmed' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateRequestStatus(
                        req.id,
                        'Transfer Arranged',
                        'Cold-chain dispatch arranged by blood bank.'
                      )
                    }
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    Mark Transfer Arranged
                  </button>
                )}
                <Link
                  to={`/blood-bank/requests/${req.id}`}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#172b4d] hover:bg-slate-50"
                >
                  Details
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
