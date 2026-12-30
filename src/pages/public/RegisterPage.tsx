
import { useState } from 'react'
import { Building2, CheckCircle2, Droplet, HeartHandshake } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { LocationPicker } from '../../components/LocationPicker'
import { useApp } from '../../services/appContext'
import { supabase } from '../../lib/supabase'
import {
  BLOOD_GROUPS,
  type BloodGroup,
  type LocationData,
  type UserRole,
} from '../../types'

const DEFAULT_LOCATION: LocationData = {
  country: 'India',
  state: 'Karnataka',
  district: 'Bengaluru Urban',
  city: 'Bengaluru',
  pinCode: '560001',
  address: '',
  lat: 12.9716,
  lng: 77.5946,
  liveSharingConsent: false,
}

export function RegisterPage() {
  const [params] = useSearchParams()
  const initialRole = params.get('role')

  const [role, setRole] = useState<Exclude<UserRole, 'admin'>>(
    initialRole === 'hospital' ||
    initialRole === 'blood_bank' ||
    initialRole === 'donor'
      ? initialRole
      : 'hospital'
  )

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [registrationNo, setRegistrationNo] = useState('')
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+')
  const [hasAuthorizedBloodCentre, setHasAuthorizedBloodCentre] = useState(false)
  const [storageArrangement, setStorageArrangement] = useState('')
  const [location, setLocation] = useState<LocationData>(DEFAULT_LOCATION)
  const [error, setError] = useState<string | null>(null)
  const [pendingSuccess, setPendingSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const { registerAccount } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete all required contact fields.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (
      (role === 'hospital' || role === 'blood_bank') &&
      !organizationName.trim()
    ) {
      setError('Please enter the institution name.')
      return
    }

    if (!location.city.trim() || !/^\d{6}$/.test(location.pinCode)) {
      setError('Please enter a valid city and 6-digit Indian PIN code.')
      return
    }

    setLoading(true)

    try {
      // Real Supabase registration for donors
      if (role === 'donor') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              phone: phone.trim(),
            },
          },
        })

        if (signUpError) {
          throw signUpError
        }

        if (!data.user) {
          throw new Error('Supabase did not return a user account.')
        }

        // A donor row can be inserted directly when signup creates a session.
        if (data.session) {
          const { error: donorError } = await supabase
            .from('donors')
            .insert({
              id: data.user.id,
              blood_group: bloodGroup,
              address: location.address,
              city: location.city,
              state: location.state,
              postal_code: location.pinCode,
              is_available: true,
            })

          if (donorError) {
            throw donorError
          }

          navigate('/donor/dashboard')
        } else {
          // Email confirmation is enabled in Supabase.
          setSuccessMessage(
            'Your account has been created. Please check your email and confirm your address. Then sign in to continue.'
          )
        }

        return
      }

      // Existing institutional demo flow.
      // Secure Supabase hospital and blood-bank registration will be added separately.
      registerAccount({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        organizationName: organizationName.trim() || undefined,
        registrationNo: registrationNo.trim() || undefined,
        location,
        hasAuthorizedBloodCentre:
          role === 'hospital' ? hasAuthorizedBloodCentre : undefined,
        storageArrangement:
          role === 'hospital' ? storageArrangement : undefined,
      })

      setPendingSuccess(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (successMessage) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#172b4d]">
            Registration Successful
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {successMessage}
          </p>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-lg bg-[#c62828] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  if (pendingSuccess) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-amber-600" />
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#172b4d]">
            Verification Pending
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Your {role === 'hospital' ? 'hospital' : 'blood bank'} account for{' '}
            <span className="font-semibold text-[#172b4d]">
              {organizationName}
            </span>{' '}
            has been submitted through the existing demo registration flow.
            Institutional Supabase registration is not connected yet.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#172b4d] hover:bg-slate-50"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
          Registration
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d]">
          Create your REDPULSE account
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Select your role below. Hospitals and blood banks require Admin
          verification before gaining full institutional access.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          {
            id: 'hospital',
            label: 'Hospital',
            desc: 'Request & track blood units',
            icon: Building2,
          },
          {
            id: 'blood_bank',
            label: 'Blood Bank',
            desc: 'Manage stock & inquiries',
            icon: Droplet,
          },
          {
            id: 'donor',
            label: 'Voluntary Donor',
            desc: 'Book donation appointments',
            icon: HeartHandshake,
          },
        ].map((r) => {
          const Icon = r.icon
          const active = role === r.id

          return (
            <button
              key={r.id}
              type="button"
              onClick={() =>
                setRole(r.id as Exclude<UserRole, 'admin'>)
              }
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#c62828] bg-red-50/50 ring-2 ring-[#c62828]/15'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  active
                    ? 'bg-[#c62828] text-white'
                    : 'bg-slate-100 text-[#172b4d]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-sm font-bold text-[#172b4d]">
                  {r.label}
                </p>
                <p className="text-xs text-slate-500">{r.desc}</p>
              </div>
            </button>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold text-[#172b4d]">
            {role === 'hospital'
              ? 'Hospital & Contact Details'
              : role === 'blood_bank'
                ? 'Blood Bank & License Details'
                : 'Donor Profile Details'}
          </h2>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#a81d25]">
              {error}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {(role === 'hospital' || role === 'blood_bank') && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {role === 'hospital'
                      ? 'Hospital Name *'
                      : 'Blood Bank Name *'}
                  </label>
                  <input
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder={
                      role === 'hospital'
                        ? 'e.g. City General Hospital'
                        : 'e.g. District Red Cross Blood Centre'
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {role === 'hospital'
                      ? 'Hospital Registration No.'
                      : 'Blood Bank License No.'}
                  </label>
                  <input
                    value={registrationNo}
                    onChange={(e) => setRegistrationNo(e.target.value)}
                    placeholder="e.g. KA/BB/2026/0012"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {role === 'donor' ? 'Full Name *' : 'Authorized Contact Person *'}
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Password *
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone *
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>

            {role === 'donor' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Blood Group *
                </label>
                <select
                  value={bloodGroup}
                  onChange={(e) =>
                    setBloodGroup(e.target.value as BloodGroup)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {role === 'hospital' && (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={hasAuthorizedBloodCentre}
                  onChange={(e) =>
                    setHasAuthorizedBloodCentre(e.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 accent-[#c62828]"
                />
                <span>
                  This hospital operates an authorized blood centre or
                  approved blood storage arrangement (eligible for Level 2
                  network coordination once verified).
                </span>
              </label>

              <input
                value={storageArrangement}
                onChange={(e) => setStorageArrangement(e.target.value)}
                placeholder="Describe approved storage arrangement (optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>
          )}
        </div>

        <LocationPicker value={location} onChange={setLocation} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#c62828] hover:underline"
            >
              Sign in here
            </Link>
          </p>

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer rounded-lg bg-[#c62828] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#a81d25] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Submitting...' : 'Submit Registration'}
          </button>
        </div>
      </form>
    </div>
  )
}
