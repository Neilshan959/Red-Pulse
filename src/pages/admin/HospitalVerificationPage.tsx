import { Check, MapPin, ShieldAlert, X } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { VerificationBadge } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'

export function HospitalVerificationPage() {
  const { state, updateHospitalVerification } = useApp()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hospital Verification"
        description="Review hospital registrations, license numbers, and authorized blood centre/storage claims."
      />

      <div className="space-y-4">
        {state.hospitals.map((h) => (
          <div
            key={h.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-base font-bold text-[#172b4d]">
                  {h.name}
                </h2>
                <VerificationBadge status={h.verificationStatus} />
                {h.hasAuthorizedBloodCentre && (
                  <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-800">
                    Level 2 Eligible
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                Reg No: <strong>{h.registrationNo}</strong> · Type: {h.type} ·
                Contact: {h.contactPerson} ({h.email})
              </p>
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#c62828]" />
                {h.location.city}, {h.location.state} – {h.location.pinCode}
              </p>
              <p className="text-xs text-slate-600">
                Storage Arrangement: <strong>{h.storageArrangement}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {h.verificationStatus !== 'verified' && (
                <button
                  type="button"
                  onClick={() => updateHospitalVerification(h.id, 'verified')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
              )}
              {h.verificationStatus !== 'rejected' && (
                <button
                  type="button"
                  onClick={() => updateHospitalVerification(h.id, 'rejected')}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </button>
              )}
              {h.verificationStatus === 'verified' && (
                <button
                  type="button"
                  onClick={() => updateHospitalVerification(h.id, 'suspended')}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Suspend
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
