import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { LocationPicker } from '../../components/LocationPicker'
import { PageHeader } from '../../components/PageHeader'
import { VerificationBadge } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'

export function HospitalProfilePage() {
  const { state } = useApp()
  const hospital =
    state.hospitals.find((h) => h.id === state.currentUser?.organizationId) ||
    state.hospitals[0]
  const [location, setLocation] = useState(hospital.location)
  const [saved, setSaved] = useState(false)

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Hospital Profile & Settings"
        description="Institutional registration details and map coordinates."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172b4d]">
              {hospital.name}
            </h2>
            <p className="text-xs text-slate-500">
              Registration: {hospital.registrationNo} · {hospital.type}
            </p>
          </div>
          <VerificationBadge status={hospital.verificationStatus} />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500">Contact Person</p>
            <p className="mt-0.5 font-medium text-[#172b4d]">{hospital.contactPerson}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Email</p>
            <p className="mt-0.5 font-medium text-[#172b4d]">{hospital.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Phone</p>
            <p className="mt-0.5 font-medium text-[#172b4d]">{hospital.phone}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Level 2 Eligibility</p>
            <p className="mt-0.5 font-medium text-[#172b4d]">
              {hospital.hasAuthorizedBloodCentre
                ? 'Authorized Blood Centre / Storage'
                : 'Not eligible for Level 2 transfers'}
            </p>
          </div>
        </div>
      </div>

      <LocationPicker value={location} onChange={setLocation} />

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Preferences saved locally
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
          }}
          className="rounded-lg bg-[#c62828] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
        >
          Save Location Preferences
        </button>
      </div>
    </div>
  )
}
