import { useState } from 'react'
import { Info } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { LocationPicker } from '../../components/LocationPicker'
import { PageHeader } from '../../components/PageHeader'
import { UrgencyBadge } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'
import {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  type BloodComponent,
  type BloodGroup,
  type LocationData,
} from '../../types'

function defaultFutureLocalInput(hoursAhead = 12): string {
  const d = new Date(Date.now() + hoursAhead * 3600 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`
}

export function CreateRequestPage() {
  const { state, createBloodRequest } = useApp()
  const navigate = useNavigate()

  const hospital = state.hospitals.find(
    (h) => h.id === state.currentUser?.organizationId
  ) || state.hospitals[0]

  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-')
  const [component, setComponent] = useState<BloodComponent>('Packed Red Blood Cells (PRBC)')
  const [unitsRequired, setUnitsRequired] = useState(2)
  const [requiredByLocal, setRequiredByLocal] = useState(() => defaultFutureLocalInput(4))
  const [patientReference, setPatientReference] = useState('')
  const [department, setDepartment] = useState('Emergency & Trauma')
  const [notes, setNotes] = useState('')
  const [location, setLocation] = useState<LocationData>(
    hospital?.location ?? {
      country: 'India',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      pinCode: '560034',
      address: '42, Koramangala 4th Block',
      lat: 12.9352,
      lng: 77.6245,
    }
  )
  const [error, setError] = useState<string | null>(null)

  const requiredByIso = requiredByLocal ? new Date(requiredByLocal).toISOString() : ''

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!requiredByLocal) {
      setError('Please select the required date and time.')
      return
    }
    if (unitsRequired < 1 || unitsRequired > 50) {
      setError('Required units must be between 1 and 50.')
      return
    }
    if (!patientReference.trim()) {
      setError('Please provide a fictional/anonymized patient or case reference.')
      return
    }

    const created = createBloodRequest({
      bloodGroup,
      component,
      unitsRequired,
      requiredBy: requiredByIso,
      patientReference: patientReference.trim(),
      department: department.trim() || undefined,
      location,
      notes: notes.trim() || undefined,
    })

    navigate(`/hospital/requests/${created.id}`)
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Create Blood Request"
        description="Urgency is calculated automatically from the required-by date and time. No manual urgency dropdown is provided."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-[#a81d25]">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Clinical Requirement
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Blood Group *
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#172b4d] focus:border-[#c62828] focus:outline-none"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Blood Component *
              </label>
              <select
                value={component}
                onChange={(e) => setComponent(e.target.value as BloodComponent)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none"
              >
                {BLOOD_COMPONENTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Required Units *
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={unitsRequired}
                onChange={(e) => setUnitsRequired(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Required Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                value={requiredByLocal}
                onChange={(e) => setRequiredByLocal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none"
              />
            </div>
          </div>

          {/* Automatic urgency live preview */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start gap-2.5 text-xs text-slate-600 max-w-lg">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#172b4d]" />
              <div>
                <p className="font-semibold text-[#172b4d]">
                  Automatically Calculated Urgency
                </p>
                <p className="mt-0.5">
                  Routine (&gt;24h) · Urgent (6–24h) · Emergency (0–6h) · Expired (past due). Adjust the required-by date/time above to see it update live.
                </p>
              </div>
            </div>
            {requiredByIso && <UrgencyBadge requiredBy={requiredByIso} />}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Hospital &amp; Case Reference
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Hospital Name
              </label>
              <input
                readOnly
                value={hospital?.name || 'Aster City Medical Centre'}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Department / Ward
              </label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Patient / Case Reference (Anonymized) *
              </label>
              <input
                value={patientReference}
                onChange={(e) => setPatientReference(e.target.value)}
                placeholder="e.g. OT-CASE-512 (Never enter real patient PHI in demo)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Additional Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Cross-match instructions, cold-chain notes, pickup contact..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <LocationPicker value={location} onChange={setLocation} />

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/hospital/dashboard')}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#172b4d] hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#c62828] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
          >
            Submit &amp; Start Level 1 Search
          </button>
        </div>
      </form>
    </div>
  )
}
