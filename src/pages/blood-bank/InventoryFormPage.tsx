import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { useApp } from '../../services/appContext'
import {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  type BloodComponent,
  type BloodGroup,
} from '../../types'

export function InventoryFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, upsertInventoryItem } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'

  const existing = id ? state.inventory.find((i) => i.id === id) : undefined

  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(
    existing?.bloodGroup || 'O+'
  )
  const [component, setComponent] = useState<BloodComponent>(
    existing?.component || 'Packed Red Blood Cells (PRBC)'
  )
  const [unitsAvailable, setUnitsAvailable] = useState(
    existing?.unitsAvailable ?? 5
  )
  const [unitsReserved, setUnitsReserved] = useState(existing?.unitsReserved ?? 0)
  const [expiryDate, setExpiryDate] = useState(
    existing?.expiryDate.slice(0, 10) ||
      new Date(Date.now() + 21 * 86400 * 1000).toISOString().slice(0, 10)
  )
  const [confirmedByStaff, setConfirmedByStaff] = useState(
    existing?.confirmedByStaff ?? false
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    upsertInventoryItem({
      id: existing?.id,
      bloodBankId: bbId,
      bloodGroup,
      component,
      unitsAvailable: Math.max(0, unitsAvailable),
      unitsReserved: Math.max(0, unitsReserved),
      expiryDate: new Date(expiryDate).toISOString(),
      confirmedByStaff,
    })
    navigate('/blood-bank/inventory')
  }

  return (
    <div className="max-w-2xl">
      <Link
        to="/blood-bank/inventory"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#172b4d]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Inventory
      </Link>

      <PageHeader
        title={existing ? 'Edit Inventory Batch' : 'Add Inventory Batch'}
        description="Update reported units. Unconfirmed entries are clearly labeled until staff verify physical stock."
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Blood Group *
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Component *
            </label>
            <select
              value={component}
              onChange={(e) => setComponent(e.target.value as BloodComponent)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              {BLOOD_COMPONENTS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Units Available *
            </label>
            <input
              type="number"
              min={0}
              value={unitsAvailable}
              onChange={(e) => setUnitsAvailable(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Units Reserved
            </label>
            <input
              type="number"
              min={0}
              value={unitsReserved}
              onChange={(e) => setUnitsReserved(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Batch Expiry Date *
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmedByStaff}
            onChange={(e) => setConfirmedByStaff(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#c62828]"
          />
          <span>
            <strong>Staff Confirmed:</strong> I have physically verified these units in cold storage and confirm they are ready for cross-match.
          </span>
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            to="/blood-bank/inventory"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#172b4d] hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-[#c62828] px-5 py-2 text-sm font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
          >
            {existing ? 'Save Changes' : 'Add Batch'}
          </button>
        </div>
      </form>
    </div>
  )
}
