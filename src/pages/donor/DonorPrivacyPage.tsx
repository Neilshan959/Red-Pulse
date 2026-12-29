import { MapPinOff, ShieldCheck } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { useApp } from '../../services/appContext'

export function DonorPrivacyPage() {
  const { state, updateDonorProfile } = useApp()
  const { privacy, location } = state.donorProfile

  const toggle = (key: keyof typeof privacy) => {
    updateDonorProfile({
      privacy: {
        ...privacy,
        [key]: !privacy[key],
      },
    })
  }

  const stopLiveSharing = () => {
    updateDonorProfile({
      location: {
        ...location,
        liveSharingConsent: false,
      },
    })
  }

  const ITEMS: {
    key: keyof typeof privacy
    title: string
    desc: string
  }[] = [
    {
      key: 'showNameToVerifiedBanksOnly',
      title: 'Show my full name to verified blood banks only',
      desc: 'Unverified institutions and public visitors will never see your personal name.',
    },
    {
      key: 'shareApproximateLocationOnly',
      title: 'Share approximate city-level location only',
      desc: 'Hide your exact street address and GPS coordinates until you book an appointment.',
    },
    {
      key: 'hideDonationHistoryFromThirdParties',
      title: 'Hide donation history from third parties',
      desc: 'Keep your past donation dates and certificate codes private to you.',
    },
    {
      key: 'allowSmsAlerts',
      title: 'Allow SMS appointment reminders',
      desc: 'Receive reminders for scheduled blood bank visits (simulated in demo).',
    },
    {
      key: 'allowEmergencyAlerts',
      title: 'Allow emergency blood group notifications',
      desc: 'Receive optional alerts when verified blood banks nearby request your blood group.',
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Privacy & Consent Settings"
        description="Control what information is shared with verified blood banks. REDPULSE never tracks your location without consent."
      />

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
        {ITEMS.map((item) => (
          <div
            key={item.key}
            className="flex items-start justify-between gap-4 p-5"
          >
            <div>
              <p className="font-heading text-sm font-bold text-[#172b4d]">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">{item.desc}</p>
            </div>
            <label className="relative inline-flex cursor-pointer items-center shrink-0">
              <input
                type="checkbox"
                checked={privacy[item.key]}
                onChange={() => toggle(item.key)}
                className="h-5 w-5 accent-[#c62828]"
              />
            </label>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" />
          <div>
            <p className="font-heading text-sm font-bold text-[#172b4d]">
              Consent-Based Live Location Sharing
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Current status:{' '}
              <strong>
                {location.liveSharingConsent
                  ? 'Active (User consented)'
                  : 'Off (No live location shared)'}
              </strong>
            </p>
          </div>
        </div>
        {location.liveSharingConsent && (
          <button
            type="button"
            onClick={stopLiveSharing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
          >
            <MapPinOff className="h-4 w-4" />
            Stop Sharing
          </button>
        )}
      </div>
    </div>
  )
}
