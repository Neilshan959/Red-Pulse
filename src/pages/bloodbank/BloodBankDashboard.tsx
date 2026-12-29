import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Droplet,
  Package,
  AlertTriangle,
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
  const myBank = state.bloodBanks.find((b) => b.id === bbId)

  const myInventory = state.inventory.filter((i) => i.bloodBankId === bbId)
  const totalUnits = myInventory.reduce((sum, i) => sum + i.unitsAvailable, 0)
  const confirmedUnits = myInventory
    .filter((i) => i.confirmedByStaff)
    .reduce((sum, i) => sum + i.unitsAvailable, 0)

  const incomingRequests = state.requests
    .filter((r) =>
      r.inquiries.some(
        (i) => i.targetType === 'blood_bank' && i.targetId === bbId
      ) || r.status === 'Searching'
    )
    .sort(
      (a, b) =>
        calculateUrgency(a.requiredBy).priorityOrder -
        calculateUrgency(b.requiredBy).priorityOrder
    )

  const pendingInquiries = state.requests.reduce(
    (count, r) =>
      count +
      r.inquiries.filter(
        (i) =>
          i.targetType === 'blood_bank' &&
          i.targetId === bbId &&
          i.status === 'Pending'
      ).length,
    0
  )

  const emergencyCount = incomingRequests.filter(
    (r) =>
      !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status) &&
      calculateUrgency(r.requiredBy).level === 'emergency'
  ).length

  const upcomingAppointments = state.appointments.filter(
    (a) =>
      a.bloodBankId === bbId &&
      (a.status === 'Scheduled' || a.status === 'Confirmed')
  ).length

  return (
    <div className="space-y-8">
      <PageHeader
        title="Blood Bank Dashboard"
        description={
          myBank
            ? `${myBank.name} · ${myBank.location.city}, ${myBank.location.state}`
            : 'Manage inventory, verify availability, and respond to hospital requests.'
        }
        actions={
          <>
            <Link
              to="/blood-bank/inventory"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#172b4d] hover:bg-slate-50"
            >
              <Package className="h-4 w-4" />
              Manage Inventory
            </Link>
            <Link
              to="/blood-bank/requests"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a81d25]"
            >
              <ClipboardList className="h-4 w-4" />
              View Incoming Requests
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Pending Inquiries"
          value={pendingInquiries}
          subtitle="Awaiting availability response"
          icon={ClipboardList}
          tone="amber"
        />
        <StatCard
          title="Emergency Requests"
          value={emergencyCount}
          subtitle="0–6h remaining, prioritized"
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          title="Confirmed Units"
          value={confirmedUnits}
          subtitle={`${totalUnits} total units reported`}
          icon={Droplet}
          tone="emerald"
        />
        <StatCard
          title="Upcoming Appointments"
          value={upcomingAppointments}
          subtitle="Donor slots scheduled"
          icon={CalendarCheck}
          tone="navy"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Priority Incoming Requests */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-heading text-base font-bold text-[#172b4d]">
                Incoming Blood Requests (Emergency First)
              </h2>
              <p className="text-xs text-slate-500">
                Urgency is calculated automatically from required-by date and time.
              </p>
            </div>
            <Link
              to="/blood-bank/requests"
              className="text-xs font-semibold text-[#c62828] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Request</th>
                  <th className="px-5 py-3">Blood &amp; Units</th>
                  <th className="px-5 py-3">Auto Urgency</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {incomingRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No incoming blood requests right now.
                    </td>
                  </tr>
                ) : (
                  incomingRequests.slice(0, 6).map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-heading text-sm font-bold text-[#172b4d]">
                          {req.referenceCode}
                        </p>
                        <p className="text-xs text-slate-500">{req.hospitalName}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <BloodGroupPill group={req.bloodGroup} />
                          <div>
                            <p className="text-xs font-semibold text-[#172b4d]">
                              {req.unitsRequired} unit(s)
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {req.component}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <UrgencyBadge requiredBy={req.requiredBy} />
                      </td>
                      <td className="px-5 py-3.5">
                        <RequestStatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/blood-bank/requests/${req.id}`}
                          className="rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inventory snapshot */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-heading text-base font-bold text-[#172b4d]">
                Stock Snapshot
              </h2>
              <p className="text-xs text-slate-500">
                Physical confirmation required
              </p>
            </div>
            <Link
              to="/blood-bank/inventory"
              className="text-xs font-semibold text-[#c62828] hover:underline"
            >
              Update
            </Link>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {myInventory.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No inventory items recorded yet.
              </div>
            ) : (
              myInventory.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 px-5 py-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BloodGroupPill group={item.bloodGroup} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#172b4d]">
                        {item.component}
                      </p>
                      <div className="mt-0.5">
                        <InventoryConfidenceBadge confirmed={item.confirmedByStaff} />
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-heading text-base font-extrabold text-[#172b4d]">
                      {item.unitsAvailable}
                    </p>
                    <p className="text-[10px] text-slate-500">units</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
            <Link
              to="/blood-bank/appointments"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172b4d] hover:text-[#c62828]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Manage {upcomingAppointments} donor appointment(s)
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
