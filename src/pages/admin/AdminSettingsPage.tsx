import { PageHeader } from '../../components/PageHeader'
import { useApp } from '../../services/appContext'

export function AdminSettingsPage() {
  const { state, updateSettings } = useApp()
  const s = state.settings

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Configure verification, Level 2 fallback policy, privacy consent, and demo banner visibility."
      />

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="font-heading text-sm font-bold text-[#172b4d]">
              Require Institution Verification
            </p>
            <p className="text-xs text-slate-600">
              Unverified hospitals and blood banks are blocked from Level 1 search results and institutional actions.
            </p>
          </div>
          <input
            type="checkbox"
            checked={s.requireInstitutionVerification}
            onChange={(e) =>
              updateSettings({
                requireInstitutionVerification: e.target.checked,
              })
            }
            className="h-5 w-5 accent-[#c62828] cursor-pointer"
          />
        </div>

        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="font-heading text-sm font-bold text-[#172b4d]">
              Allow Level 2 Hospital Network Fallback
            </p>
            <p className="text-xs text-slate-600">
              Only authorized blood centres/approved storage units participate. No Level 3 escalation exists.
            </p>
          </div>
          <input
            type="checkbox"
            checked={s.allowLevel2Fallback}
            onChange={(e) =>
              updateSettings({ allowLevel2Fallback: e.target.checked })
            }
            className="h-5 w-5 accent-[#c62828] cursor-pointer"
          />
        </div>

        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="font-heading text-sm font-bold text-[#172b4d]">
              Require Consent for Live Location Sharing
            </p>
            <p className="text-xs text-slate-600">
              Enforce explicit opt-in and a visible Stop Sharing button before any live GPS tracking.
            </p>
          </div>
          <input
            type="checkbox"
            checked={s.consentRequiredForLiveLocation}
            onChange={(e) =>
              updateSettings({
                consentRequiredForLiveLocation: e.target.checked,
              })
            }
            className="h-5 w-5 accent-[#c62828] cursor-pointer"
          />
        </div>

        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="font-heading text-sm font-bold text-[#172b4d]">
              Show Simulated Prototype Banner
            </p>
            <p className="text-xs text-slate-600">
              Clearly distinguish fictional demo data from a real backend.
            </p>
          </div>
          <input
            type="checkbox"
            checked={s.demoBannerEnabled}
            onChange={(e) =>
              updateSettings({ demoBannerEnabled: e.target.checked })
            }
            className="h-5 w-5 accent-[#c62828] cursor-pointer"
          />
        </div>
      </div>
    </div>
  )
}
