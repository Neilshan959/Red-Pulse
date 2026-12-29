import { useState } from 'react'
import { AlertTriangle, Building2, Check, MapPin, Send, X } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { VerificationBadge } from '../../components/StatusBadges'
import { calculateDistanceKm } from '../../lib/indiaLocations'
import { useApp } from '../../services/appContext'

export function HospitalNetworkPage() {
  const { state, sendInquiry, respondToInquiry } = useApp()
  const myHospitalId = state.currentUser?.organizationId || 'hosp-1'
  const myHospital = state.hospitals.find((h) => h.id === myHospitalId)
  const [selectedRequestId, setSelectedRequestId] = useState(
    state.requests.find(
      (r) => r.hospitalId === myHospitalId && !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
    )?.id || ''
  )
  const [sentMap, setSentMap] = useState<Record<string, boolean>>({})

  // Level 2 ONLY includes verified hospitals with authorized blood centres / approved storage
  const eligiblePartners = state.hospitals.filter(
    (h) =>
      h.id !== myHospitalId &&
      h.verificationStatus === 'verified' &&
      h.hasAuthorizedBloodCentre
  )

  const openRequests = state.requests.filter(
    (r) => r.hospitalId === myHospitalId && !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
  )

  // Incoming Level 2 coordination requests targeting this hospital
  const incomingCoordination = state.requests.flatMap((req) =>
    req.inquiries
      .filter((inq) => inq.targetType === 'hospital' && inq.targetId === myHospitalId)
      .map((inq) => ({ req, inq }))
  )

  return (
    <div className="space-y-8">
      <PageHeader
        title="Hospital Network (Level 2 Fallback)"
        description="Fallback coordination strictly with verified hospitals operating authorized blood centres or approved storage arrangements."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong>Level 2 Policy:</strong> Only use when no suitable Level 1 blood bank is available. Ordinary hospital ward stock is never assumed transferable. <strong>No Level 3 escalation</strong> is implemented.
        </p>
      </div>

      {/* Eligible partner hospitals */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold text-[#172b4d]">
            Authorized Hospital Partners
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600">Link request:</span>
            <select
              value={selectedRequestId}
              onChange={(e) => setSelectedRequestId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-[#c62828] focus:outline-none"
            >
              {openRequests.length === 0 ? (
                <option value="">No open requests</option>
              ) : (
                openRequests.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.referenceCode} · {r.bloodGroup} {r.component}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {eligiblePartners.map((partner) => {
            const dist = myHospital
              ? calculateDistanceKm(
                  myHospital.location.lat,
                  myHospital.location.lng,
                  partner.location.lat,
                  partner.location.lng
                )
              : 0
            return (
              <div
                key={partner.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Building2 className="h-4 w-4 text-purple-700" />
                    <h3 className="font-heading text-base font-bold text-[#172b4d]">
                      {partner.name}
                    </h3>
                    <VerificationBadge status={partner.verificationStatus} />
                  </div>
                  <p className="mt-2 rounded-lg bg-purple-50 border border-purple-100 px-3 py-2 text-xs font-medium text-purple-900">
                    {partner.storageArrangement}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#c62828]" />
                    {partner.location.city}, {partner.location.state} · {dist} km away
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!selectedRequestId || sentMap[partner.id]}
                  onClick={() => {
                    if (!selectedRequestId) return
                    sendInquiry(
                      selectedRequestId,
                      'hospital',
                      partner.id,
                      partner.name,
                      2
                    )
                    setSentMap((prev) => ({ ...prev, [partner.id]: true }))
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#172b4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90 disabled:bg-emerald-700 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sentMap[partner.id]
                    ? 'Coordination Request Sent'
                    : 'Send Level 2 Coordination Request'}
                </button>
              </div>
            )
          })}
        </div>
      </section>

      {/* Incoming coordination requests */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Incoming Coordination Requests
          </h2>
          <p className="text-xs text-slate-500">
            Requests sent to your hospital&rsquo;s authorized storage unit from partner hospitals.
          </p>
        </div>

        {incomingCoordination.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No incoming Level 2 coordination requests at the moment.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {incomingCoordination.map(({ req, inq }) => (
              <div
                key={inq.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-heading text-sm font-bold text-[#172b4d]">
                    {req.referenceCode} · {req.bloodGroup} {req.component} ({req.unitsRequired} units)
                  </p>
                  <p className="text-xs text-slate-600">
                    From {req.hospitalName} · Status: <strong>{inq.status}</strong>
                  </p>
                  {inq.message && (
                    <p className="mt-1 text-xs text-slate-500">{inq.message}</p>
                  )}
                </div>
                {inq.status === 'Pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        respondToInquiry(
                          req.id,
                          inq.id,
                          'Accepted',
                          req.unitsRequired,
                          'Transfer arrangement accepted by authorized hospital centre.'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        respondToInquiry(
                          req.id,
                          inq.id,
                          'Rejected',
                          0,
                          'Unable to release approved storage units.'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
