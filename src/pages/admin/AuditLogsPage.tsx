import { useState } from 'react'
import { Search } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { formatDateTime } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function AuditLogsPage() {
  const { state } = useApp()
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('all')

  const logs = state.auditLogs
    .filter((l) => (severity === 'all' ? true : l.severity === severity))
    .filter((l) =>
      `${l.action} ${l.actorName} ${l.target} ${l.details}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )

  const badge = (s: string) => {
    if (s === 'high') return 'bg-red-50 text-[#a81d25] border-red-200'
    if (s === 'medium') return 'bg-amber-50 text-amber-800 border-amber-200'
    return 'bg-slate-100 text-slate-600 border-slate-200'
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Traceable log of verification decisions, status transitions, and consent actions."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, actor, or target..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
          />
        </div>
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
        >
          <option value="all">All Severities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Target</th>
                <th className="px-5 py-3">Details</th>
                <th className="px-5 py-3">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-xs font-bold text-[#172b4d]">
                      {log.actorName}
                    </p>
                    <p className="text-[11px] capitalize text-slate-500">
                      {log.actorRole.replace('_', ' ')}
                    </p>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-[#172b4d]">
                    {log.action}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-700">
                    {log.target}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    {log.details}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${badge(
                        log.severity
                      )}`}
                    >
                      {log.severity}
                    </span>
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
