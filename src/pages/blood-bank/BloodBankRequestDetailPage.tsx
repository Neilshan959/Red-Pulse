import { useState } from 'react'
import { ArrowLeft, Check, CheckCircle2, X } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  RequestStatusBadge,
  UrgencyBadge,
} from '../../components/StatusBadges'
import { formatDateTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function BloodBankRequestDetailPage() {
  const { id } = useParams()
  const { state, respondToInquiry, sendInquiry, updateRequestStatus } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'
  const bbName =
    state.bloodBanks.find((b) => b.id === bbId)?.name ||
    'Karnataka State Blood Bank'

  const req = state.requests.find((r) => r.id === id)
  const [offeredUnits, setOfferedUnits] = useState(req?.unitsRequired ?? 1)
  const [responseNote, setResponseNote] = useState('')

  if (!req) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="font-heading text-lg font-bold text-[#172b4d]">Request not found</p>
        <Link to="/blood-bank/requests" className="mt-3 inline-block text-sm font-semibold text-[#c62828]">
          Back to Incoming Requests
        </Link>
      </div>
    )
  }

  const myInquiry = req.inquiries.find(
    (i) => i.targetType === 'blood_bank' && i.targetId === bbId
  )

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        to="/blood-bank/requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#172b4d]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Incoming Requests
      </Link>

      <PageHeader
        title={`Request ${req.referenceCode}`}
        description={`From ${req.hospitalName} · ${req.location.city}, ${req.location.state}`}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <BloodGroupPill group={req.bloodGroup} />
            <div>
              <p className="font-heading text-lg font-bold text-[#172b4d]">
                {req.component}
              </p>
              <p className="text-xs text-slate-500">
                {req.unitsRequired} unit(s) · Required by {formatDateTime(req.requiredBy)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <UrgencyBadge requiredBy={req.requiredBy} />
            <RequestStatusBadge status={req.status} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div>
            <p className="font-semibold text-slate-500 uppercase">Hospital Address</p>
            <p className="mt-1 text-slate-700">
              {req.location.address}, {req.location.city}, {req.location.state} – {req.location.pinCode}
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-500 uppercase">Case Reference &amp; Notes</p>
            <p className="mt-1 text-slate-700">{req.patientReference}</p>
            {req.notes && <p className="mt-1 text-slate-600">{req.notes}</p>}
          </div>
        </div>
      </div>

      {/* Response & Availability Confirmation Box */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-base font-bold text-[#172b4d]">
          Accept / Reject &amp; Availability Confirmation
        </h2>
        <p className="text-xs text-slate-600">
          Reported inventory never guarantees stock. Physically verify units before clicking &ldquo;Confirm Availability&rdquo;.
        </p>

        {!myInquiry ? (
          <button
            type="button"
            onClick={() =>
              sendInquiry(
                req.id,
                'blood_bank',
                bbId,
                bbName,
                1,
                'Blood bank volunteered to check stock availability.'
              )
            }
            className="rounded-lg bg-[#172b4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90 cursor-pointer"
          >
            Claim Inquiry &amp; Review Stock
          </button>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Units Offered
                </label>
                <input
                  type="number"
                  min={0}
                  max={req.unitsRequired}
                  value={offeredUnits}
                  onChange={(e) => setOfferedUnits(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Staff Note to Hospital
                </label>
                <input
                  value={responseNote}
                  onChange={(e) => setResponseNote(e.target.value)}
                  placeholder="e.g. Units cross-matched and packed for dispatch"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  respondToInquiry(
                    req.id,
                    myInquiry.id,
                    'Accepted',
                    offeredUnits,
                    responseNote || 'Inquiry accepted; checking physical units.'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#172b4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                Accept Inquiry
              </button>

              <button
                type="button"
                onClick={() =>
                  respondToInquiry(
                    req.id,
                    myInquiry.id,
                    'Availability Confirmed',
                    offeredUnits,
                    responseNote || `Confirmed ${offeredUnits} unit(s) physically available.`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm Availability
              </button>

              {req.status === 'Confirmed' && (
                <button
                  type="button"
                  onClick={() =>
                    updateRequestStatus(
                      req.id,
                      'Transfer Arranged',
                      'Blood bank marked transfer arranged / dispatched.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Mark Transfer Arranged
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  respondToInquiry(
                    req.id,
                    myInquiry.id,
                    'Rejected',
                    0,
                    responseNote || 'Insufficient compatible stock.'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
                Reject
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
