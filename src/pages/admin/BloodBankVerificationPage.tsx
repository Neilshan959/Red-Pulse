import { Check, MapPin, ShieldAlert, X } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { VerificationBadge } from '../../components/StatusBadges'
import { formatRelativeTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function BloodBankVerificationPage() {
  const { state, updateBloodBankVerification } = useApp()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blood Bank Verification"
        description="Verify blood bank licenses before enabling Level 1 search visibility and institutional actions."
      />

      <div className="space-y-4">
        {state.bloodBanks.map((b) => (
          <div
            key={b.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-base font-bold text-[#172b4d]">
                  {b.name}
                </h2>
                <VerificationBadge status={b.verificationStatus} />
                {b.is24x7 && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#172b4d]">
                    24×7
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                License: <strong>{b.licenseNo}</strong> · Category: {b.category}{' '}
                · Contact: {b.contactPerson} ({b.email})
              </p>
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#c62828]" />
                {b.location.city}, {b.location.state} – {b.location.pinCode} ·
                Last stock update {formatRelativeTime(b.lastInventoryUpdate)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {b.verificationStatus !== 'verified' && (
                <button
                  type="button"
                  onClick={() => updateBloodBankVerification(b.id, 'verified')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
              )}
              {b.verificationStatus !== 'rejected' && (
                <button
                  type="button"
                  onClick={() => updateBloodBankVerification(b.id, 'rejected')}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </button>
              )}
              {b.verificationStatus === 'verified' && (
                <button
                  type="button"
                  onClick={() => updateBloodBankVerification(b.id, 'suspended')}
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
