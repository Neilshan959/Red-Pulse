import { useState } from 'react'
import { CheckCircle2, Edit3, PlusCircle, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  InventoryConfidenceBadge,
} from '../../components/StatusBadges'
import { formatRelativeTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'
import { BLOOD_GROUPS, type BloodGroup } from '../../types'

export function InventoryManagementPage() {
  const { state, upsertInventoryItem, deleteInventoryItem } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'
  const [groupFilter, setGroupFilter] = useState<BloodGroup | 'ALL'>('ALL')

  const items = state.inventory
    .filter((i) => i.bloodBankId === bbId)
    .filter((i) => groupFilter === 'ALL' || i.bloodGroup === groupFilter)

  return (
    <div>
      <PageHeader
        title="Inventory Management"
        description="Reported entries are flagged until staff physically confirm available units."
        actions={
          <Link
            to="/blood-bank/inventory/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25]"
          >
            <PlusCircle className="h-4 w-4" />
            Add Inventory
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setGroupFilter('ALL')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            groupFilter === 'ALL'
              ? 'bg-[#172b4d] text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Groups
        </button>
        {BLOOD_GROUPS.map((bg) => (
          <button
            key={bg}
            type="button"
            onClick={() => setGroupFilter(bg)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              groupFilter === bg
                ? 'bg-[#c62828] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {bg}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Blood Group</th>
                <th className="px-5 py-3">Component</th>
                <th className="px-5 py-3">Available</th>
                <th className="px-5 py-3">Reserved</th>
                <th className="px-5 py-3">Expiry</th>
                <th className="px-5 py-3">Confirmation</th>
                <th className="px-5 py-3">Updated</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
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
                  <td className="px-5 py-3.5 text-slate-600">{item.unitsReserved}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {item.expiryDate.slice(0, 10)}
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
                          title="Confirm physical availability"
                          className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Confirm
                        </button>
                      )}
                      <Link
                        to={`/blood-bank/inventory/${item.id}/edit`}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteInventoryItem(item.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-[#a81d25] hover:bg-red-50 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
