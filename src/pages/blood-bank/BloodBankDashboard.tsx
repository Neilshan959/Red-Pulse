import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Droplet,
  Inbox,
  PlusCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import {
  BloodGroupPill,
  InventoryConfidenceBadge,
  RequestStatusBadge,
  UrgencyBadge,
} from '../../components/StatusBadges'
import { calculateUrgency } from '../../lib/urgency'
import { useApp } from '../../services/appContext'

export function BloodBankDashboard() {
  const { state } = useApp()
  const bbId = state.currentUser?.organizationId || 'bb-1'

  const myInventory = state.inventory.filter((i) => i.bloodBankId === bbId)
  const totalUnits = myInventory.reduce((sum, i) => sum + i.unitsAvailable, 0)
  const unconfirmedCount = myInventory.filter((i) => !i.confirmedByStaff).length

  const incoming = state.requests
    .filter((r) =>
      r.inquiries.some((i) => i.targetType === 'blood_bank' && i.targetId === bbId)
    )
    .sort(
      (a, b) =>
        calculateUrgency(a.requiredBy).priorityOrder -
        calculateUrgency(b.requiredBy).priorityOrder
    )

  const emergencyIncoming = incoming.filter(
    (r) =>
      calculateUrgency(r.requiredBy).level === 'emergency' &&
      r.status !== 'Fulfilled'
  ).length

  const upcomingAppointments = state.appointments.filter(
    (a) => a.bloodBankId === bbId && ['Scheduled', 'Confirmed'].includes(a.status)
  ).length

  return (
    <div>
      <PageHeader
        title="Blood Bank Dashboard"
        description={
          state.currentUser?.organizationName || 'Karnataka State Blood Bank'
        }
        actions={
          <Link
            to="/blood-bank/inventory/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25]"
          >
            <PlusCircle className="h-4 w-4" />
            Add Inventory Batch
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Available Units"
          value={totalUnits}
          subtitle={`${unconfirmedCount} batch(es) need confirmation`}
          icon={Droplet}
          tone="navy"
        />
        <StatCard
          title="Emergency Inquiries"
          value={emergencyIncoming}
          subtitle="Prioritized at top"
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          title="Total Inquiries"
          value={incoming.length}
          subtitle="From verified hospitals"
          icon={Inbox}
          tone="amber"
        />
        <StatCard
          title="Donor Appointments"
          value={upcomingAppointments}
          subtitle="Scheduled & confirmed"
          icon={CalendarCheck}
          tone="emerald"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Incoming Requests */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-heading text-base font-bold text-[#172b4d]">
              Incoming Inquiries (Emergency First)
            </h2>
            <Link
              to="/blood-bank/requests"
              className="text-xs font-semibold text-[#c62828] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {incoming.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No incoming inquiries right now.
              </div>
            ) : (
              incoming.slice(0, 5).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <BloodGroupPill group={req.bloodGroup} />
                    <div>
                      <p className="font-heading text-sm font-bold text-[#172b4d]">
                        {req.referenceCode} · {req.hospitalName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {req.component} · {req.unitsRequired} unit(s)
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <UrgencyBadge requiredBy={req.requiredBy} />
                    <RequestStatusBadge status={req.status} />
                    <Link
                      to={`/blood-bank/requests/${req.id}`}
                      className="rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Inventory Snapshot */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs h-fit">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-heading text-base font-bold text-[#172b4d]">
              Inventory Snapshot
            </h2>
            <Link
              to="/blood-bank/inventory"
              className="text-xs font-semibold text-[#c62828] hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {myInventory.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BloodGroupPill group={item.bloodGroup} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#172b4d]">
                      {item.component}
                    </p>
                    <InventoryConfidenceBadge confirmed={item.confirmedByStaff} />
                  </div>
                </div>
                <span className="font-heading text-sm font-extrabold text-[#172b4d]">
                  {item.unitsAvailable}u
                </span>
              </div>
            ))}
            {myInventory.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">
                <CheckCircle2 className="mx-auto h-6 w-6 text-slate-300" />
                No inventory entries yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
