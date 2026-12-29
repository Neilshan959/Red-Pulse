import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react'

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email'),
  organization: z.string().optional(),
  topic: z.string().min(1, 'Select a topic'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactFormValues = z.infer<typeof contactSchema>

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: 'General Inquiry' },
  })

  const onSubmit = () => {
    setSubmitted(true)
    reset()
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
            Contact Us
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d]">
            Get in touch with REDPULSE
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Have feedback about this hackathon prototype or institutional onboarding demo? Send a simulated message below.
          </p>

          <div className="mt-8 space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#c62828]" />
              <div>
                <p className="font-semibold text-[#172b4d]">Demo Support Email</p>
                <p className="text-slate-600">desk@redpulse.demo</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-[#c62828]" />
              <div>
                <p className="font-semibold text-[#172b4d]">Coordination Helpline (Fictional)</p>
                <p className="text-slate-600">+91 80 4000 0001</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#c62828]" />
              <div>
                <p className="font-semibold text-[#172b4d]">Location</p>
                <p className="text-slate-600">Bengaluru, Karnataka, India</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="mt-3 font-heading text-xl font-bold text-[#172b4d]">
                Message Received (Simulated)
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Thank you for reaching out. In production, this will submit to Supabase Edge Functions.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 rounded-lg bg-[#172b4d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#172b4d]/90 cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    {...register('name')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
                  />
                  {errors.name && <p className="mt-1 text-xs text-[#c62828]">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#c62828]">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Organization</label>
                  <input
                    {...register('organization')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Topic *</label>
                  <select
                    {...register('topic')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  >
                    <option>General Inquiry</option>
                    <option>Hospital Onboarding</option>
                    <option>Blood Bank Verification</option>
                    <option>Donor Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
                <textarea
                  rows={4}
                  {...register('message')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
                />
                {errors.message && <p className="mt-1 text-xs text-[#c62828]">{errors.message.message}</p>}
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
