import { useState } from 'react'
import { Check, MapPin, ShieldCheck, X } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { BloodGroupPill } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'
import { BLOOD_GROUPS } from '../../types'

export function DonorApplicationsPage() {
  const { state, updateAppointmentStatus } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'
  const [groupFilter, setGroupFilter] = useState('all')

  const donor = state.donorProfile
  const showDonor =
    groupFilter === 'all' || donor.bloodGroup === groupFilter

  const donorApps = state.appointments.filter((a) => a.bloodBankId === bbId)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Donor Applications & Registry"
        description="Voluntary donor availability respecting individual privacy preferences."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <p>
          <strong>Donor Privacy Active:</strong> Donor identities and exact coordinates are masked whenever donors opt into privacy controls. Never track donor locations without explicit consent.
        </p>
      </div>

      <div className="flex items-center gap-3">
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

      {/* Available Voluntary Donor Card */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Available Voluntary Donors
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {!showDonor ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No donors match the selected blood group.
            </div>
          ) : (
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <BloodGroupPill group={donor.bloodGroup} />
                <div>
                  <p className="font-heading text-sm font-bold text-[#172b4d]">
                    {donor.privacy.showNameToVerifiedBanksOnly
                      ? donor.name
                      : 'Verified Voluntary Donor'}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#c62828]" />
                    {donor.privacy.shareApproximateLocationOnly
                      ? `${donor.location.city}, ${donor.location.state} (Approximate)`
                      : `${donor.location.address}, ${donor.location.city}`}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  donor.availableToDonate
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                {donor.availableToDonate ? 'Available to Donate' : 'Unavailable'}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Appointment applications */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            Pending Appointment Applications
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {donorApps.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No donor appointment applications found.
            </div>
          ) : (
            donorApps.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <BloodGroupPill group={apt.donorBloodGroup} />
                  <div>
                    <p className="font-heading text-sm font-bold text-[#172b4d]">
                      {apt.donorName} · {apt.component}
                    </p>
                    <p className="text-xs text-slate-500">
                      {apt.date} at {apt.timeSlot} · Status: <strong>{apt.status}</strong>
                    </p>
                  </div>
                </div>
                {apt.status === 'Scheduled' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
