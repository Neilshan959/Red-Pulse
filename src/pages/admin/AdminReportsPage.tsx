import { Download } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '../../components/PageHeader'
import { calculateUrgency } from '../../lib/urgency'
import { useApp } from '../../services/appContext'
import { BLOOD_GROUPS } from '../../types'

const COLORS = ['#c62828', '#f97316', '#10b981', '#64748b']

export function AdminReportsPage() {
  const { state } = useApp()

  const urgencyCounts = ['emergency', 'urgent', 'routine', 'expired'].map(
    (lvl) => ({
      name: lvl.charAt(0).toUpperCase() + lvl.slice(1),
      value: state.requests.filter(
        (r) => calculateUrgency(r.requiredBy).level === lvl
      ).length,
    })
  )

  const byGroup = BLOOD_GROUPS.map((bg) => ({
    group: bg,
    requests: state.requests.filter((r) => r.bloodGroup === bg).length,
    units: state.inventory
      .filter((i) => i.bloodGroup === bg)
      .reduce((s, i) => s + i.unitsAvailable, 0),
  }))

  const handleExport = () => {
    const csv = [
      'Reference,Hospital,BloodGroup,Component,Units,Status,MatchLevel',
      ...state.requests.map(
        (r) =>
          `${r.referenceCode},"${r.hospitalName}",${r.bloodGroup},"${r.component}",${r.unitsRequired},${r.status},${r.matchLevel ?? ''}`
      ),
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'redpulse-requests-report.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Operational summaries using simulated prototype data."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#172b4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export Requests CSV
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Requests by Auto-Urgency Level
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={urgencyCounts}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {urgencyCounts.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Stock Units vs Demand by Blood Group
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byGroup}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="group" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="units" name="Available Units" fill="#172b4d" radius={[4, 4, 0, 0]} />
                <Bar dataKey="requests" name="Requests" fill="#c62828" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
