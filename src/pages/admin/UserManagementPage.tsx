import { useState } from 'react'
import { Search } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { VerificationBadge } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'

export function UserManagementPage() {
  const { state, toggleUserActive } = useApp()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  const filtered = state.users
    .filter((u) => (roleFilter === 'all' ? true : u.role === roleFilter))
    .filter((u) =>
      `${u.name} ${u.email} ${u.organizationName || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage accounts across Hospital, Blood Bank, Donor, and Admin roles."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, organization..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
        >
          <option value="all">All Roles</option>
          <option value="hospital">Hospital</option>
          <option value="blood_bank">Blood Bank</option>
          <option value="donor">Donor</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Verification</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-heading text-sm font-bold text-[#172b4d]">
                      {u.name}
                    </p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-3.5 capitalize text-xs font-semibold text-[#172b4d]">
                    {u.role.replace('_', ' ')}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {u.organizationName || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <VerificationBadge status={u.verificationStatus} />
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        u.active
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-300 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {u.active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleUserActive(u.id)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#172b4d] hover:bg-slate-50 cursor-pointer"
                    >
                      {u.active ? 'Disable' : 'Enable'}
                    </button>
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
