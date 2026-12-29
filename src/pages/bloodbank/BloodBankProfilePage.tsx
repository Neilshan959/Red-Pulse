import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { LocationPicker } from '../../components/LocationPicker'
import { PageHeader } from '../../components/PageHeader'
import { VerificationBadge } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'
import type { LocationData } from '../../types'

export function BloodBankProfilePage() {
  const { state } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'
  const bank = state.bloodBanks.find((b) => b.id === bbId) || state.bloodBanks[0]

  const [location, setLocation] = useState<LocationData>(bank.location)
  const [saved, setSaved] = useState(false)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Settings"
        description="Blood bank license metadata, operating hours, and verified location."
        actions={<VerificationBadge status={bank.verificationStatus} />}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 grid gap-4 sm:grid-cols-2 text-sm">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Blood Bank Name
          </p>
          <p className="mt-1 font-heading font-bold text-[#172b4d]">{bank.name}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase">
            License Number
          </p>
          <p className="mt-1 font-medium text-slate-800">{bank.licenseNo}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase">Category</p>
          <p className="mt-1 font-medium text-slate-800">{bank.category}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Operating Hours
          </p>
          <p className="mt-1 font-medium text-slate-800">
            {bank.operatingHours} {bank.is24x7 ? '(24×7)' : ''}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Contact Person
          </p>
          <p className="mt-1 font-medium text-slate-800">{bank.contactPerson}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Email &amp; Phone
          </p>
          <p className="mt-1 font-medium text-slate-800">
            {bank.email} · {bank.phone}
          </p>
        </div>
      </div>

      <LocationPicker value={location} onChange={setLocation} />

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Profile saved (demo)
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            setSaved(true)
            setTimeout(() => setSaved(false), 2500)
          }}
          className="rounded-lg bg-[#c62828] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
        >
          Save Profile Changes
        </button>
      </div>
    </div>
  )
}
