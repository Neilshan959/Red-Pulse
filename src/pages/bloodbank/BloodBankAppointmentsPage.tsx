import { CalendarCheck, CheckCircle2, XCircle } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { BloodGroupPill } from '../../components/StatusBadges'
import { useApp } from '../../services/appContext'

export function BloodBankAppointmentsPage() {
  const { state, updateAppointmentStatus } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'
  const appointments = state.appointments.filter((a) => a.bloodBankId === bbId)

  const badgeStyle = (status: string) => {
    if (status === 'Confirmed')
      return 'bg-emerald-50 text-emerald-800 border-emerald-200'
    if (status === 'Completed')
      return 'bg-blue-50 text-blue-800 border-blue-200'
    if (status === 'Cancelled')
      return 'bg-slate-100 text-slate-600 border-slate-300'
    return 'bg-amber-50 text-amber-800 border-amber-200'
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        description="Confirm, complete, or cancel scheduled donor appointments."
      />

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {appointments.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarCheck className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-[#172b4d]">
              No appointments scheduled
            </p>
            <p className="mt-1 text-xs text-slate-500">
              When donors book slots with your blood bank, they will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <BloodGroupPill group={apt.donorBloodGroup} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-bold text-[#172b4d]">
                        {apt.donorName}
                      </p>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle(
                          apt.status
                        )}`}
                      >
                        {apt.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {apt.component} · {apt.date} · {apt.timeSlot}
                    </p>
                    {apt.notes && (
                      <p className="mt-1 text-xs text-slate-500">Note: {apt.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {apt.status === 'Scheduled' && (
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirm
                    </button>
                  )}
                  {(apt.status === 'Scheduled' || apt.status === 'Confirmed') && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#a81d25] hover:bg-red-100 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
