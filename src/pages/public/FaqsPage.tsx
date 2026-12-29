import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const FAQS = [
  {
    q: 'Why is there no manual urgency dropdown when creating a blood request?',
    a: 'REDPULSE automatically computes urgency from the required-by date and time to ensure consistent triage: Emergency (0–6 hours), Urgent (6–24 hours), Routine (>24 hours), and Expired (past due).',
  },
  {
    q: 'Does reported blood bank inventory guarantee availability?',
    a: 'No. Reported entries are clearly labeled until blood bank staff physically inspect and confirm the units for a specific inquiry.',
  },
  {
    q: 'What happens if no verified blood bank matches in Level 1?',
    a: 'The hospital can use Level 2 fallback to coordinate with verified hospitals that have authorized blood centres or approved storage arrangements. Ordinary ward stock is never assumed transferable. There is no Level 3 escalation.',
  },
  {
    q: 'When is a blood request marked as Fulfilled?',
    a: 'Only after the requesting hospital explicitly confirms receipt of the blood units.',
  },
  {
    q: 'How is donor privacy and location handled?',
    a: 'Donors control privacy toggles in their workspace. Browser GPS and live location sharing require explicit opt-in consent and can be stopped immediately with the Stop Sharing button.',
  },
  {
    q: 'Is this connected to a real database?',
    a: 'No. This is a frontend hackathon prototype using fictional data stored locally in your browser (localStorage). The service layer is structured cleanly for future Supabase integration.',
  },
]

export function FaqsPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
        Help Centre
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d] sm:text-4xl">
        Frequently Asked Questions
      </h1>
      <div className="mt-8 space-y-3">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx
          return (
            <div
              key={item.q}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm font-bold text-[#172b4d] hover:bg-slate-50 cursor-pointer"
              >
                {item.q}
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
