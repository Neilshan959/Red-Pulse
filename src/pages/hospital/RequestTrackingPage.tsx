import { ArrowLeft, Building2, CheckCircle2, Search, XCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  LevelBadge,
  RequestStatusBadge,
  UrgencyBadge,
} from '../../components/StatusBadges'
import { formatDateTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function RequestTrackingPage() {
  const { id } = useParams()
  const { state, updateRequestStatus, confirmHospitalFulfillment } = useApp()
  const req = state.requests.find((r) => r.id === id)

  if (!req) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="font-heading text-lg font-bold text-[#172b4d]">Request not found</p>
        <Link
          to="/hospital/requests"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#c62828]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Requests
        </Link>
      </div>
    )
  }

  const canConfirmFulfilled =
    ['Confirmed', 'Transfer Arranged', 'Availability Found'].includes(req.status) &&
    !req.hospitalConfirmedFulfillment

  return (
    <div className="space-y-6">
      <Link
        to="/hospital/requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#172b4d]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Requests
      </Link>

      <PageHeader
        title={`Request ${req.referenceCode}`}
        description={`Created ${formatDateTime(req.createdAt)} · ${req.patientReference}`}
        actions={
          <>
            {canConfirmFulfilled && (
              <button
                type="button"
                onClick={() => confirmHospitalFulfillment(req.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm Receipt &amp; Mark Fulfilled
              </button>
            )}
            {!['Fulfilled', 'Cancelled', 'Expired'].includes(req.status) && (
              <button
                type="button"
                onClick={() =>
                  updateRequestStatus(req.id, 'Cancelled', 'Cancelled by requesting hospital.')
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
              >
                <XCircle className="h-4 w-4" />
                Cancel
              </button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <BloodGroupPill group={req.bloodGroup} />
                <div>
                  <p className="font-heading text-lg font-bold text-[#172b4d]">
                    {req.component}
                  </p>
                  <p className="text-xs text-slate-500">
                    {req.unitsRequired} unit(s) required by {formatDateTime(req.requiredBy)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <UrgencyBadge requiredBy={req.requiredBy} />
                <RequestStatusBadge status={req.status} />
                <LevelBadge level={req.matchLevel} />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
              <div>
                <p className="font-semibold text-slate-500 uppercase">Location</p>
                <p className="mt-1 text-slate-800">
                  {req.location.address}, {req.location.city}, {req.location.district}, {req.location.state} – {req.location.pinCode}
                </p>
                <p className="mt-0.5 text-slate-500">
                  Coords: {req.location.lat}, {req.location.lng}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-500 uppercase">Assigned Partner</p>
                <p className="mt-1 text-slate-800 font-semibold">
                  {req.assignedBloodBankName || req.assignedHospitalName || 'Pending confirmation'}
                </p>
                {req.notes && <p className="mt-2 text-slate-600">Notes: {req.notes}</p>}
              </div>
            </div>

            {!['Fulfilled', 'Cancelled', 'Expired'].includes(req.status) && (
              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                <Link
                  to="/hospital/search-banks"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#a81d25]"
                >
                  <Search className="h-3.5 w-3.5" />
                  Level 1: Search Blood Banks
                </Link>
                <Link
                  to="/hospital/network"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3.5 py-2 text-xs font-semibold text-purple-800 hover:bg-purple-100"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Level 2: Hospital Network Fallback
                </Link>
              </div>
            )}
          </div>

          {/* Inquiries */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-heading text-base font-bold text-[#172b4d]">
                Sent Inquiries &amp; Confirmations
              </h2>
            </div>
            {req.inquiries.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No inquiries sent yet. Use Level 1 Blood Bank Search to contact verified centres.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {req.inquiries.map((inq) => (
                  <div key={inq.id} className="p-4 sm:px-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-heading text-sm font-bold text-[#172b4d]">
                          {inq.targetName}
                        </p>
                        <p className="text-xs text-slate-500">
                          Level {inq.level} · {inq.targetType === 'blood_bank' ? 'Blood Bank' : 'Authorized Hospital Centre'} · Sent {formatDateTime(inq.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          inq.status === 'Availability Confirmed'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : inq.status === 'Rejected'
                            ? 'bg-red-50 text-[#a81d25] border border-red-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {inq.status}
                      </span>
                    </div>
                    {inq.message && (
                      <p className="mt-2 text-xs text-slate-600">{inq.message}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right timeline */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Audit Timeline
          </h2>
          <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-4">
            {req.timeline.map((ev) => (
              <li key={ev.id} className="relative">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#c62828] ring-4 ring-white" />
                <p className="text-xs font-bold text-[#172b4d]">{ev.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{ev.description}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {ev.actor} · {formatDateTime(ev.timestamp)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
