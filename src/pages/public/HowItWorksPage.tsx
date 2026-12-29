import { ArrowRight, Building2, CheckCircle2, Clock, Droplet, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

export function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      icon: Clock,
      title: 'Hospital submits request & auto-urgency runs',
      body: 'The requesting hospital enters blood group, component, required units, required-by date/time, patient reference, location (India State/District/City/PIN + Leaflet map), and notes. REDPULSE automatically assigns Emergency (0–6h), Urgent (6–24h), Routine (>24h), or Expired.',
    },
    {
      num: '02',
      icon: Search,
      title: 'Level 1 — Verified Blood Bank Search',
      body: 'REDPULSE filters verified blood banks matching the requested blood group and component, displays reported units, last-updated time, confirmation status, and distance in km. The hospital sends formal inquiries rather than assuming availability.',
    },
    {
      num: '03',
      icon: Droplet,
      title: 'Blood Bank reviews & confirms availability',
      body: 'Emergency requests are prioritized at the top. Blood bank staff accept/reject inquiries and confirm real physical availability before units are reserved.',
    },
    {
      num: '04',
      icon: Building2,
      title: 'Level 2 — Hospital Network Fallback (when needed)',
      body: 'If no suitable verified blood bank is available, the hospital can escalate strictly to Level 2: verified hospitals with authorized blood centres or approved storage arrangements. Ordinary ward stock is never assumed transferable. No Level 3 escalation exists.',
    },
    {
      num: '05',
      icon: CheckCircle2,
      title: 'Transfer Arranged & Hospital Confirms Fulfillment',
      body: 'Requests move through transparent statuses (Searching → Availability Found → Verification Pending → Confirmed → Transfer Arranged → Fulfilled). A request is only marked Fulfilled after the requesting hospital confirms receipt.',
    },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
        Workflow Guide
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d] sm:text-4xl">
        How REDPULSE coordinates blood requests safely
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
        Every step preserves auditability, verification, and realistic medical constraints.
      </p>

      <div className="mt-10 space-y-4">
        {steps.map((s) => {
          const Icon = s.icon
          return (
            <div
              key={s.num}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-start"
            >
              <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:w-16 shrink-0">
                <span className="font-heading text-xs font-extrabold text-[#c62828]">
                  STEP {s.num}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172b4d] text-white">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-[#172b4d]">
                  {s.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {s.body}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 rounded-lg bg-[#c62828] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25]"
        >
          Try the Workflow in Demo
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/faqs"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#172b4d] hover:bg-slate-50"
        >
          Read FAQs
        </Link>
      </div>
    </div>
  )
}
