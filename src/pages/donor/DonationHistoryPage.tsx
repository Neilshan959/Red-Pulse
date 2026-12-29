import { Award, Droplet, History } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import { BloodGroupPill } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'

export function DonationHistoryPage() {
  const { state } = useApp()
  const records = state.donationHistory
  const totalUnits = records.reduce((s, r) => s + r.units, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Donation History"
        description="Your recorded voluntary blood donations and certificate reference codes (demo data)."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Donations Completed"
          value={records.length}
          subtitle="Verified records"
          icon={History}
          tone="navy"
        />
        <StatCard
          title="Total Units Donated"
          value={totalUnits}
          subtitle="Whole blood & components"
          icon={Droplet}
          tone="red"
        />
        <StatCard
          title="Certificates Issued"
          value={records.length}
          subtitle="Available for reference"
          icon={Award}
          tone="emerald"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Blood Bank</th>
                <th className="px-5 py-3">Blood Group</th>
                <th className="px-5 py-3">Component</th>
                <th className="px-5 py-3">Units</th>
                <th className="px-5 py-3">City</th>
                <th className="px-5 py-3">Certificate Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                    {rec.date}
                  </td>
                  <td className="px-5 py-3.5 font-heading text-sm font-bold text-[#172b4d]">
                    {rec.bloodBankName}
                  </td>
                  <td className="px-5 py-3.5">
                    <BloodGroupPill group={rec.bloodGroup} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    {rec.component}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#172b4d]">
                    {rec.units}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {rec.locationCity}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-800">
                      {rec.certificateCode}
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
