import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  MapPin,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../../services/appContext'

export function HomePage() {
  const { state } = useApp()
  const verifiedBanks = state.bloodBanks.filter((b) => b.verificationStatus === 'verified').length
  const verifiedHospitals = state.hospitals.filter((h) => h.verificationStatus === 'verified').length
  const confirmedUnits = state.inventory
    .filter((i) => i.confirmedByStaff)
    .reduce((acc, i) => acc + i.unitsAvailable, 0)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#172b4d] via-[#1c355f] to-[#172b4d] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-red-100">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              Verified Blood Coordination Platform · India
            </div>

            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Connecting hospitals with{' '}
              <span className="text-red-400">verified blood banks</span> when every minute counts.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              REDPULSE helps hospitals submit urgent blood requests with automatic urgency calculation, check verified Level 1 blood banks, escalate via Level 2 authorized hospital networks, and lets donors book appointments securely.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-[#c62828] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#a81d25] transition-colors"
              >
                Explore Demo Workspaces
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Create Account
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
              <div>
                <p className="font-heading text-2xl font-extrabold text-white">{verifiedBanks}</p>
                <p className="text-xs text-slate-300">Verified Blood Banks</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold text-white">{verifiedHospitals}</p>
                <p className="text-xs text-slate-300">Verified Hospitals</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold text-white">{confirmedUnits}</p>
                <p className="text-xs text-slate-300">Confirmed Units Listed</p>
              </div>
            </div>
          </div>

          <div className="mt-12 lg:col-span-5 lg:mt-0">
            <div className="rounded-2xl border border-white/15 bg-white p-6 text-[#172b4d] shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Live Matching Preview
                  </p>
                  <p className="font-heading text-base font-bold text-[#172b4d]">
                    Auto-Urgency &amp; 2-Level Flow
                  </p>
                </div>
                <Activity className="h-5 w-5 text-[#c62828]" />
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#a81d25]">
                    <span className="h-2 w-2 rounded-full bg-[#c62828]" />
                    EMERGENCY
                  </span>
                  <span className="text-xs font-medium text-red-900">0–6 hours remaining</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-xs font-bold text-orange-800">
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                    URGENT
                  </span>
                  <span className="text-xs font-medium text-orange-900">6–24 hours remaining</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    ROUTINE
                  </span>
                  <span className="text-xs font-medium text-emerald-900">More than 24 hours</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <span className="h-2 w-2 rounded-full bg-slate-500" />
                    EXPIRED
                  </span>
                  <span className="text-xs font-medium text-slate-600">Required time passed</span>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                <p className="font-semibold text-[#172b4d]">Strict Availability Safety:</p>
                <p className="mt-1">
                  Unconfirmed inventory is never treated as guaranteed stock. Staff confirmation is always required before fulfillment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2-Level Matching */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
            Coordination Workflow
          </p>
          <h2 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d]">
            Structured Level 1 &amp; Level 2 matching
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            Designed around realistic healthcare safeguards—no uncontrolled escalation, no unverified inventory promises.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#c62828]">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-[#172b4d]">
              1. Automatic Urgency
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Hospitals enter the required-by date and time. REDPULSE automatically computes Routine, Urgent, Emergency, or Expired—no manual override dropdown.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172b4d]/10 text-[#172b4d]">
              <Droplet className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-[#172b4d]">
              2. Level 1 · Blood Banks
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Matches verified blood banks by blood group, component, reported units, and distance. Hospitals send inquiries and wait for physical availability confirmation.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-bold text-[#172b4d]">
              3. Level 2 · Hospital Network
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Only if no Level 1 blood bank is available, REDPULSE searches verified hospitals with authorized blood centres or approved storage arrangements.
            </p>
          </div>
        </div>
      </section>

      {/* Role Portals */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
              Role-Based Workspaces
            </p>
            <h2 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d]">
              Four focused portals in one platform
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Hospital Workspace',
                desc: 'Create blood requests, search verified banks, coordinate Level 2 fallback, and confirm fulfillment.',
                icon: Building2,
                color: 'text-[#c62828] bg-red-50',
              },
              {
                title: 'Blood Bank Workspace',
                desc: 'Manage blood inventory, confirm real unit availability, handle inquiries, and coordinate transfers.',
                icon: Droplet,
                color: 'text-[#172b4d] bg-slate-100',
              },
              {
                title: 'Donor Workspace',
                desc: 'Set availability, find nearby verified banks on OpenStreetMap, book slots, and control privacy.',
                icon: HeartHandshake,
                color: 'text-emerald-700 bg-emerald-50',
              },
              {
                title: 'Admin Workspace',
                desc: 'Verify hospitals and blood banks, monitor urgent escalations, inventory, reports, and audit logs.',
                icon: ShieldCheck,
                color: 'text-amber-700 bg-amber-50',
              },
            ].map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.title}
                  className="flex flex-col rounded-xl border border-slate-200 bg-[#f8fafc] p-5"
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-[#172b4d]">
                    {card.title}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                    {card.desc}
                  </p>
                  <Link
                    to="/login"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#c62828] hover:text-[#a81d25]"
                  >
                    Try Demo
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Location & Privacy Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[#172b4d] p-8 text-white sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-300">
              <MapPin className="h-4 w-4" />
              India-Wide Coverage · Privacy First
            </div>
            <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
              28 States, 8 Union Territories, OpenStreetMap &amp; Consent-Only GPS
            </h2>
            <p className="mt-3 text-sm text-slate-300">
              Every location selector supports manual editing, pin placement, and browser GPS only with explicit consent. A Stop Sharing control is always one click away.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-200">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                No silent tracking
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Strict role separation
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Supabase RLS-ready architecture
              </span>
            </div>
          </div>
          <div className="mt-6 shrink-0 lg:mt-0">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-[#c62828] px-6 py-3 text-sm font-semibold text-white hover:bg-[#a81d25] transition-colors"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
