import { useState } from 'react'
import { CalendarCheck, CheckCircle2, XCircle } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { useApp } from '../../services/appContext'
import { BLOOD_COMPONENTS, type BloodComponent } from '../../types'

const TIME_SLOTS = [
  '09:30 AM',
  '11:00 AM',
  '12:30 PM',
  '02:30 PM',
  '04:00 PM',
  '05:30 PM',
]

export function DonorAppointmentsPage() {
  const [params] = useSearchParams()
  const { state, bookAppointment, updateAppointmentStatus } = useApp()
  const verifiedBanks = state.bloodBanks.filter(
    (b) => b.verificationStatus === 'verified'
  )

  const [bloodBankId, setBloodBankId] = useState(
    params.get('bankId') ||
      state.donorProfile.preferredBloodBankId ||
      verifiedBanks[0]?.id ||
      ''
  )
  const [date, setDate] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  )
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0])
  const [component, setComponent] = useState<BloodComponent>('Whole Blood')
  const [notes, setNotes] = useState('')
  const [bookedMsg, setBookedMsg] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const bank = verifiedBanks.find((b) => b.id === bloodBankId)
    if (!bank) return
    bookAppointment({
      bloodBankId: bank.id,
      bloodBankName: bank.name,
      date,
      timeSlot,
      component,
      notes: notes.trim() || undefined,
    })
    setNotes('')
    setBookedMsg(true)
    setTimeout(() => setBookedMsg(false), 3000)
  }

  const myAppointments = state.appointments.filter(
    (a) => a.donorId === state.donorProfile.id
  )

  return (
    <div className="space-y-8">
      <PageHeader
        title="Appointment Booking"
        description="Schedule a voluntary blood donation appointment at a verified blood bank."
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-heading text-base font-bold text-[#172b4d]">
          Book New Donation Slot
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Verified Blood Bank
            </label>
            <select
              value={bloodBankId}
              onChange={(e) => setBloodBankId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              {verifiedBanks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.location.city})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Donation Component
            </label>
            <select
              value={component}
              onChange={(e) => setComponent(e.target.value as BloodComponent)}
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
              Preferred Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Time Slot
            </label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Notes (Optional)
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any preferences or notes for the blood bank staff"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {bookedMsg && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Appointment scheduled!
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
          >
            <CalendarCheck className="h-4 w-4" />
            Confirm Booking
          </button>
        </div>
      </form>

      {/* My Appointments */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            My Appointments
          </h2>
        </div>
        {myAppointments.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No appointments booked yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myAppointments.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-heading text-sm font-bold text-[#172b4d]">
                    {apt.bloodBankName}
                  </p>
                  <p className="text-xs text-slate-600">
                    {apt.date} at {apt.timeSlot} · {apt.component} · Status:{' '}
                    <strong>{apt.status}</strong>
                  </p>
                </div>
                {(apt.status === 'Scheduled' || apt.status === 'Confirmed') && (
                  <button
                    type="button"
                    onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                    className="inline-flex items-center gap-1 self-start rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
