import { HeartPulse, Lock, ShieldCheck, Users } from 'lucide-react'

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
        About REDPULSE
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d] sm:text-4xl">
        Built to make blood coordination transparent, verified, and fast.
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
        REDPULSE is a student hackathon prototype built with fictional Indian healthcare data. It demonstrates how hospitals, licensed blood banks, voluntary donors, and platform administrators can coordinate safely through structured verification and consent-based location sharing.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {[
          {
            icon: ShieldCheck,
            title: 'Verification Before Trust',
            text: 'Only verified blood banks and hospitals appear in matching searches. Reported inventory is clearly flagged until blood bank staff physically confirm unit availability.',
          },
          {
            icon: HeartPulse,
            title: 'Objective Urgency Priority',
            text: 'Urgency is always calculated automatically from the required-by timestamp (Emergency, Urgent, Routine, or Expired) to keep triage fair and consistent.',
          },
          {
            icon: Lock,
            title: 'Privacy & Consent First',
            text: 'Donors control whether their name, approximate area, and history are shared. Live GPS sharing requires explicit opt-in consent and can be stopped instantly.',
          },
          {
            icon: Users,
            title: 'Ready for Production Backend',
            text: 'While this prototype persists fictional demo data in localStorage, services, types, and role boundaries are cleanly separated for future Supabase + RLS integration.',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#c62828]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-heading text-lg font-bold text-[#172b4d]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.text}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
