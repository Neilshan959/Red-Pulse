import {
  CalendarCheck,
  Droplet,
  HeartHandshake,
  History,
  MapPin,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import { BloodGroupPill } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'

export function DonorDashboard() {
  const { state, updateDonorProfile } = useApp()
  const donor = state.donorProfile

  const preferredBank = state.bloodBanks.find(
    (b) => b.id === donor.preferredBloodBankId
  )
  const myAppointments = state.appointments.filter(
    (a) => a.donorId === donor.id
  )
  const upcoming = myAppointments.find(
    (a) => a.status === 'Scheduled' || a.status === 'Confirmed'
  )

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome, ${donor.name}`}
        description="Manage your blood group profile, donation availability, preferred blood bank, and appointments."
        actions={
          <Link
            to="/donor/appointments"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25]"
          >
            <CalendarCheck className="h-4 w-4" />
            Book Appointment
          </Link>
        }
      />

      {/* Availability banner */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <BloodGroupPill group={donor.bloodGroup} />
          <div>
            <p className="font-heading text-base font-bold text-[#172b4d]">
              Donation Availability Status
            </p>
            <p className="text-xs text-slate-600">
              {donor.availableToDonate
                ? 'You are currently listed as available for voluntary donation alerts.'
                : 'You are currently paused from voluntary donation alerts.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            updateDonorProfile({ availableToDonate: !donor.availableToDonate })
          }
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            donor.availableToDonate
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'border border-slate-300 bg-white text-[#172b4d] hover:bg-slate-50'
          }`}
        >
          {donor.availableToDonate ? 'Available · Pause Alerts' : 'Paused · Mark Available'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Blood Group"
          value={donor.bloodGroup}
          subtitle="Verified donor profile"
          icon={Droplet}
          tone="red"
        />
        <StatCard
          title="Total Donations"
          value={state.donationHistory.length}
          subtitle={
            donor.lastDonationDate
              ? `Last: ${donor.lastDonationDate}`
              : 'No donations recorded'
          }
          icon={History}
          tone="emerald"
        />
        <StatCard
          title="Upcoming Slots"
          value={
            myAppointments.filter(
              (a) => a.status === 'Scheduled' || a.status === 'Confirmed'
            ).length
          }
          subtitle="Scheduled appointments"
          icon={CalendarCheck}
          tone="navy"
        />
        <StatCard
          title="Privacy Controls"
          value="Active"
          subtitle={
            donor.privacy.shareApproximateLocationOnly
              ? 'Approximate location only'
              : 'Standard privacy'
          }
          icon={ShieldCheck}
          tone="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Preferred Blood Bank */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Preferred Blood Bank
            </p>
            {preferredBank ? (
              <>
                <h2 className="mt-2 font-heading text-lg font-bold text-[#172b4d]">
                  {preferredBank.name}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-[#c62828]" />
                  {preferredBank.location.city}, {preferredBank.location.state} ·{' '}
                  {preferredBank.operatingHours}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                No preferred blood bank selected yet.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/donor/blood-banks"
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#172b4d] hover:bg-slate-50"
            >
              Change Preferred Bank
            </Link>
            <Link
              to="/donor/appointments"
              className="rounded-lg bg-[#172b4d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
            >
              Schedule Visit
            </Link>
          </div>
        </div>

        {/* Upcoming Appointment */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Next Appointment
            </p>
            {upcoming ? (
              <>
                <h2 className="mt-2 font-heading text-lg font-bold text-[#172b4d]">
                  {upcoming.bloodBankName}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  {upcoming.date} at {upcoming.timeSlot} · {upcoming.component}
                </p>
                <span className="mt-2 inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {upcoming.status}
                </span>
              </>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                You have no upcoming donation appointments.
              </p>
            )}
          </div>
          <Link
            to="/donor/history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c62828] hover:underline"
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            View Donation History &amp; Certificates
          </Link>
        </div>
      </div>
    </div>
  )
}
