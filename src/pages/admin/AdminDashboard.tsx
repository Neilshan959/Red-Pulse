import {
  Activity,
  Building2,
  Droplet,
  ShieldAlert,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import { VerificationBadge } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'
import { BLOOD_GROUPS } from '../../types'

export function AdminDashboard() {
  const { state } = useApp()

  const pendingHospitals = state.hospitals.filter(
    (h) => h.verificationStatus === 'pending'
  )
  const pendingBanks = state.bloodBanks.filter(
    (b) => b.verificationStatus === 'pending'
  )
  const pendingTotal = pendingHospitals.length + pendingBanks.length
  const activeRequests = state.requests.filter(
    (r) => !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
  ).length

  const inventoryData = BLOOD_GROUPS.map((bg) => ({
    group: bg,
    units: state.inventory
      .filter((i) => i.bloodGroup === bg)
      .reduce((s, i) => s + i.unitsAvailable, 0),
  }))

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Platform verification queues, request monitoring, blood stock analytics, and audit logs."
        actions={
          <Link
            to="/admin/reports"
            className="rounded-lg bg-[#172b4d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
          >
            View Reports &amp; Analytics
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Pending Verifications"
          value={pendingTotal}
          subtitle={`${pendingHospitals.length} hospitals · ${pendingBanks.length} banks`}
          icon={ShieldAlert}
          tone="amber"
        />
        <StatCard
          title="Total Users"
          value={state.users.length}
          subtitle="Across all 4 roles"
          icon={Users}
          tone="navy"
        />
        <StatCard
          title="Active Requests"
          value={activeRequests}
          subtitle="Level 1 & Level 2 active"
          icon={Activity}
          tone="red"
        />
        <StatCard
          title="Verified Blood Banks"
          value={
            state.bloodBanks.filter((b) => b.verificationStatus === 'verified')
              .length
          }
          subtitle="Eligible for Level 1 search"
          icon={Droplet}
          tone="emerald"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Inventory chart */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="font-heading text-base font-bold text-[#172b4d]">
              Reported Units by Blood Group
            </h2>
            <p className="text-xs text-slate-500">
              Aggregated across all registered blood banks (demo data).
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="group" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="units" fill="#c62828" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Verification queue */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-heading text-base font-bold text-[#172b4d]">
              Verification Queue
            </h2>
            <p className="text-xs text-slate-500">
              Institutions awaiting Admin review
            </p>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {pendingTotal === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                All hospitals and blood banks are reviewed.
              </div>
            ) : (
              <>
                {pendingHospitals.map((h) => (
                  <Link
                    key={h.id}
                    to="/admin/hospitals"
                    className="flex items-center justify-between gap-2 px-5 py-3 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-heading text-xs font-bold text-[#172b4d]">
                        {h.name}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Building2 className="h-3 w-3" /> Hospital
                      </p>
                    </div>
                    <VerificationBadge status={h.verificationStatus} />
                  </Link>
                ))}
                {pendingBanks.map((b) => (
                  <Link
                    key={b.id}
                    to="/admin/blood-banks"
                    className="flex items-center justify-between gap-2 px-5 py-3 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-heading text-xs font-bold text-[#172b4d]">
                        {b.name}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Droplet className="h-3 w-3" /> Blood Bank
                      </p>
                    </div>
                    <VerificationBadge status={b.verificationStatus} />
                  </Link>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
