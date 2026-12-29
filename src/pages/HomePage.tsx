import { Droplet } from 'lucide-react'

export function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-bg px-6 py-16 text-center">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-red text-white shadow-sm">
        <Droplet className="h-7 w-7" aria-hidden="true" />
      </div>

      <h1 className="font-heading text-4xl font-extrabold tracking-tight text-brand-navy sm:text-5xl">
        RED<span className="text-brand-red">PULSE</span>
      </h1>

      <p className="mt-4 max-w-md text-base leading-relaxed text-brand-navy/75 sm:text-lg">
        Connecting hospitals with verified blood banks and making donor
        appointment booking simple.
      </p>

      <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-brand-navy/10 bg-white px-4 py-2 text-xs font-medium text-brand-navy/70 shadow-xs">
        <span className="h-2 w-2 rounded-full bg-brand-red" aria-hidden="true" />
        Step 1 setup complete &middot; Fictional hackathon prototype
      </div>
    </main>
  )
}
