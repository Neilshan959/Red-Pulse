import { useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import {
  BloodGroupPill,
  InventoryConfidenceBadge,
} from '../../components/StatusBadges'
import { formatRelativeTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'
import { BLOOD_GROUPS } from '../../types'

export function AdminInventoryMonitoringPage() {
  const { state } = useApp()
  const [groupFilter, setGroupFilter] = useState('all')

  const rows = state.inventory
    .filter((i) => (groupFilter === 'all' ? true : i.bloodGroup === groupFilter))
    .map((item) => ({
      item,
      bank: state.bloodBanks.find((b) => b.id === item.bloodBankId),
    }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Monitoring"
        description="Inspect reported versus staff-confirmed blood units across all registered blood banks."
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setGroupFilter('all')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            groupFilter === 'all'
              ? 'border-[#c62828] bg-[#c62828] text-white'
              : 'border-slate-300 bg-white text-[#172b4d]'
          }`}
        >
          All
        </button>
        {BLOOD_GROUPS.map((bg) => (
          <button
            key={bg}
            type="button"
            onClick={() => setGroupFilter(bg)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              groupFilter === bg
                ? 'border-[#c62828] bg-[#c62828] text-white'
                : 'border-slate-300 bg-white text-[#172b4d]'
            }`}
          >
            {bg}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Blood Bank</th>
                <th className="px-5 py-3">Group</th>
                <th className="px-5 py-3">Component</th>
                <th className="px-5 py-3">Available</th>
                <th className="px-5 py-3">Confidence</th>
                <th className="px-5 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ item, bank }) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-heading text-sm font-bold text-[#172b4d]">
                      {bank?.name || item.bloodBankId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {bank?.location.city || '—'}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <BloodGroupPill group={item.bloodGroup} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    {item.component}
                  </td>
                  <td className="px-5 py-3.5 font-heading font-extrabold text-[#172b4d]">
                    {item.unitsAvailable}
                  </td>
                  <td className="px-5 py-3.5">
                    <InventoryConfidenceBadge confirmed={item.confirmedByStaff} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatRelativeTime(item.lastUpdated)}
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
