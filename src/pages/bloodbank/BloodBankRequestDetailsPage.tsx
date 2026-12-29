import { useState } from 'react'
import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck, XCircle } from 'lucide-react'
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

export function BloodBankRequestDetailsPage() {
  const { id } = useParams()
  const { state, respondToInquiry, sendInquiry } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'
  const myBank = state.bloodBanks.find((b) => b.id === bbId)

  const req = state.requests.find((r) => r.id === id)
  const [offeredUnits, setOfferedUnits] = useState(req?.unitsRequired || 1)
  const [message, setMessage] = useState(
    'Units physically verified in cold storage and ready for release.'
  )

  if (!req) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="font-heading text-lg font-bold text-[#172b4d]">
          Request not found
        </p>
        <Link
          to="/blood-bank/requests"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#c62828]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Incoming Requests
        </Link>
      </div>
    )
  }

  const myInquiry = req.inquiries.find(
    (i) => i.targetType === 'blood_bank' && i.targetId === bbId
  )
  const matchingStock = state.inventory.filter(
    (i) =>
      i.bloodBankId === bbId &&
      i.bloodGroup === req.bloodGroup &&
      i.component === req.component
  )
  const stockCount = matchingStock.reduce((s, i) => s + i.unitsAvailable, 0)

  const handleAction = (
    decision: 'Accepted' | 'Rejected' | 'Availability Confirmed'
  ) => {
    if (myInquiry) {
      respondToInquiry(req.id, myInquiry.id, decision, offeredUnits, message)
    } else if (myBank) {
      sendInquiry(req.id, 'blood_bank', bbId, myBank.name, 1, message)
    }
  }

  return (
    <div className="space-y-6">
      <Link
        to="/blood-bank/requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#172b4d]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Incoming Requests
      </Link>

      <PageHeader
        title={`Request ${req.referenceCode}`}
        description={`From ${req.hospitalName} · Patient Ref: ${req.patientReference}`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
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

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div>
                <p className="font-semibold text-slate-500 uppercase">
                  Hospital Location
                </p>
                <p className="mt-1 flex items-start gap-1.5 text-slate-800">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c62828]" />
                  <span>
                    {req.location.address}, {req.location.city},{' '}
                    {req.location.district}, {req.location.state} –{' '}
                    {req.location.pinCode}
                  </span>
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-500 uppercase">
                  Your Matching Reported Stock
                </p>
                <p className="mt-1 font-heading text-lg font-extrabold text-[#172b4d]">
                  {stockCount} unit(s)
                </p>
                <p className="text-slate-500">
                  Manual confirmation is required before release.
                </p>
              </div>
            </div>

            {req.notes && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                <strong>Hospital Notes:</strong> {req.notes}
              </div>
            )}
          </div>

          {/* Action / Availability Confirmation Panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-heading text-base font-bold text-[#172b4d]">
              Response &amp; Availability Confirmation
            </h2>
            <p className="text-xs text-slate-500">
              {myInquiry
                ? `Current inquiry status: ${myInquiry.status}`
                : 'No direct inquiry sent yet. You can initiate a response below.'}
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Units Offered
                </label>
                <input
                  type="number"
                  min={0}
                  value={offeredUnits}
                  onChange={(e) => setOfferedUnits(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Confirmation / Response Note
                </label>
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {myInquiry ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleAction('Availability Confirmed')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Confirm Availability
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('Accepted')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#172b4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Accept Request
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('Rejected')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleAction('Accepted')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Offer Availability to Hospital
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Request Timeline
          </h2>
          <div className="mt-4 space-y-4">
            {req.timeline.map((evt) => (
              <div key={evt.id} className="relative pl-5 border-l-2 border-slate-200">
                <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#c62828]" />
                <p className="text-xs font-bold text-[#172b4d]">{evt.title}</p>
                <p className="text-xs text-slate-600">{evt.description}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  {evt.actor} · {formatDateTime(evt.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
