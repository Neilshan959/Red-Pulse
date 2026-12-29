import { useState } from 'react'
import { CheckCircle2, Edit3, Plus, Search, Trash2, X } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  InventoryConfidenceBadge,
} from '../../components/StatusBadges'
import { formatRelativeTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'
import {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  type BloodComponent,
  type BloodGroup,
  type InventoryItem,
} from '../../types'

interface FormState {
  id?: string
  bloodGroup: BloodGroup
  component: BloodComponent
  unitsAvailable: number
  unitsReserved: number
  expiryDate: string
  confirmedByStaff: boolean
}

const emptyForm = (): FormState => ({
  bloodGroup: 'O+',
  component: 'Packed Red Blood Cells (PRBC)',
  unitsAvailable: 5,
  unitsReserved: 0,
  expiryDate: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
  confirmedByStaff: true,
})

export function InventoryManagementPage() {
  const { state, upsertInventoryItem, deleteInventoryItem } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'

  const [groupFilter, setGroupFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm())

  const items = state.inventory
    .filter((i) => i.bloodBankId === bbId)
    .filter((i) => (groupFilter === 'all' ? true : i.bloodGroup === groupFilter))
    .filter((i) =>
      `${i.bloodGroup} ${i.component}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )

  const openAdd = () => {
    setForm(emptyForm())
    setModalOpen(true)
  }

  const openEdit = (item: InventoryItem) => {
    setForm({
      id: item.id,
      bloodGroup: item.bloodGroup,
      component: item.component,
      unitsAvailable: item.unitsAvailable,
      unitsReserved: item.unitsReserved,
      expiryDate: item.expiryDate,
      confirmedByStaff: item.confirmedByStaff,
    })
    setModalOpen(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    upsertInventoryItem({
      id: form.id,
      bloodBankId: bbId,
      bloodGroup: form.bloodGroup,
      component: form.component,
      unitsAvailable: Math.max(0, Number(form.unitsAvailable)),
      unitsReserved: Math.max(0, Number(form.unitsReserved)),
      expiryDate: form.expiryDate,
      confirmedByStaff: form.confirmedByStaff,
    })
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description="Add, edit, or physically confirm blood stock units. Hospitals see last-updated times and confirmation status."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add / Update Stock
          </button>
        }
      />

      {/* Quick Blood Group Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {BLOOD_GROUPS.map((bg) => {
          const units = state.inventory
            .filter((i) => i.bloodBankId === bbId && i.bloodGroup === bg)
            .reduce((s, i) => s + i.unitsAvailable, 0)
          const active = groupFilter === bg
          return (
            <button
              key={bg}
              type="button"
              onClick={() => setGroupFilter(active ? 'all' : bg)}
              className={`rounded-xl border p-3 text-center transition-all cursor-pointer ${
                active
                  ? 'border-[#c62828] bg-red-50 ring-2 ring-[#c62828]/15'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="font-heading text-xs font-bold text-[#c62828]">{bg}</p>
              <p className="mt-1 font-heading text-xl font-extrabold text-[#172b4d]">
                {units}
              </p>
              <p className="text-[10px] text-slate-500">units</p>
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blood group or component..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
          />
        </div>
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
        >
          <option value="all">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Blood Group</th>
                <th className="px-5 py-3">Component</th>
                <th className="px-5 py-3">Available</th>
                <th className="px-5 py-3">Reserved</th>
                <th className="px-5 py-3">Expiry Date</th>
                <th className="px-5 py-3">Confidence</th>
                <th className="px-5 py-3">Last Updated</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No inventory entries match your filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <BloodGroupPill group={item.bloodGroup} />
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#172b4d]">
                      {item.component}
                    </td>
                    <td className="px-5 py-3.5 font-heading font-extrabold text-[#172b4d]">
                      {item.unitsAvailable}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {item.unitsReserved}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {item.expiryDate}
                    </td>
                    <td className="px-5 py-3.5">
                      <InventoryConfidenceBadge confirmed={item.confirmedByStaff} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatRelativeTime(item.lastUpdated)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {!item.confirmedByStaff && (
                          <button
                            type="button"
                            onClick={() =>
                              upsertInventoryItem({
                                ...item,
                                confirmedByStaff: true,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                            title="Mark physically confirmed"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-slate-300 p-1.5 text-[#172b4d] hover:bg-slate-50 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteInventoryItem(item.id)}
                          className="rounded-lg border border-red-200 p-1.5 text-[#a81d25] hover:bg-red-50 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172b4d]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-heading text-lg font-bold text-[#172b4d]">
                {form.id ? 'Edit Inventory Entry' : 'Add Blood Inventory'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Blood Group
                  </label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) =>
                      setForm({ ...form, bloodGroup: e.target.value as BloodGroup })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Component
                  </label>
                  <select
                    value={form.component}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        component: e.target.value as BloodComponent,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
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
                    Available Units
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.unitsAvailable}
                    onChange={(e) =>
                      setForm({ ...form, unitsAvailable: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Reserved Units
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.unitsReserved}
                    onChange={(e) =>
                      setForm({ ...form, unitsReserved: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) =>
                      setForm({ ...form, expiryDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.confirmedByStaff}
                  onChange={(e) =>
                    setForm({ ...form, confirmedByStaff: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 accent-[#c62828]"
                />
                <span>
                  Physically verified &amp; confirmed by blood bank staff (cold-chain checked).
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#172b4d] hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#c62828] px-5 py-2 text-xs font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
                >
                  Save Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
