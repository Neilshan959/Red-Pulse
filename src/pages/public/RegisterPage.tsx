import { useState } from 'react'
import { Building2, CheckCircle2, Droplet, HeartHandshake } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { LocationPicker } from '../../components/LocationPicker'
import { useApp } from '../../services/appContext'
import { BLOOD_GROUPS, type BloodGroup, type LocationData, type UserRole } from '../../types'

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
    initialRole === 'hospital' || initialRole === 'blood_bank' || initialRole === 'donor'
      ? initialRole
      : 'hospital'
  )
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [registrationNo, setRegistrationNo] = useState('')
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+')
  const [hasAuthorizedBloodCentre, setHasAuthorizedBloodCentre] = useState(false)
  const [storageArrangement, setStorageArrangement] = useState('')
  const [location, setLocation] = useState<LocationData>(DEFAULT_LOCATION)
  const [error, setError] = useState<string | null>(null)
  const [pendingSuccess, setPendingSuccess] = useState(false)

  const { registerAccount } = useApp()
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete all required contact fields.')
      return
    }
    if ((role === 'hospital' || role === 'blood_bank') && !organizationName.trim()) {
      setError('Please enter the institution name.')
      return
    }
    if (!location.city.trim() || location.pinCode.length !== 6) {
      setError('Please enter a valid city and 6-digit Indian PIN code.')
      return
    }

    registerAccount({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role,
      organizationName: organizationName.trim() || undefined,
      registrationNo: registrationNo.trim() || undefined,
      bloodGroup: role === 'donor' ? bloodGroup : undefined,
      location,
      hasAuthorizedBloodCentre: role === 'hospital' ? hasAuthorizedBloodCentre : undefined,
      storageArrangement: role === 'hospital' ? storageArrangement : undefined,
    })

    if (role === 'donor') {
      navigate('/donor/dashboard')
    } else {
      setPendingSuccess(true)
    }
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
            <span className="font-semibold text-[#172b4d]">{organizationName}</span> has been submitted for Admin review. Restricted institutional actions remain locked until verified.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                navigate(role === 'blood_bank' ? '/blood-bank/dashboard' : '/hospital/dashboard')
              }
              className="rounded-lg bg-[#c62828] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
            >
              Open Workspace (Limited)
            </button>
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#172b4d] hover:bg-slate-50"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto">
        <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
          Registration
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d]">
          Create your REDPULSE account
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Select your role below. Hospitals and blood banks require Admin verification before gaining full institutional access.
        </p>
      </div>

      {/* Role selection */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { id: 'hospital', label: 'Hospital', desc: 'Request & track blood units', icon: Building2 },
          { id: 'blood_bank', label: 'Blood Bank', desc: 'Manage stock & inquiries', icon: Droplet },
          { id: 'donor', label: 'Voluntary Donor', desc: 'Book donation appointments', icon: HeartHandshake },
        ].map((r) => {
          const Icon = r.icon
          const active = role === r.id
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id as Exclude<UserRole, 'admin'>)}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#c62828] bg-red-50/50 ring-2 ring-[#c62828]/15'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  active ? 'bg-[#c62828] text-white' : 'bg-slate-100 text-[#172b4d]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-sm font-bold text-[#172b4d]">{r.label}</p>
                <p className="text-xs text-slate-500">{r.desc}</p>
              </div>
            </button>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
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
                    {role === 'hospital' ? 'Hospital Name *' : 'Blood Bank Name *'}
                  </label>
                  <input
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
                    {role === 'hospital' ? 'Hospital Registration No.' : 'Blood Bank License No.'}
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
              />
            </div>

            {role === 'donor' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group *</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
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
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-3">
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasAuthorizedBloodCentre}
                  onChange={(e) => setHasAuthorizedBloodCentre(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#c62828]"
                />
                <span>
                  This hospital operates an authorized blood centre or approved blood storage arrangement (eligible for Level 2 network coordination once verified).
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
            <Link to="/login" className="font-semibold text-[#c62828] hover:underline">
              Sign in here
            </Link>
          </p>
          <button
            type="submit"
            className="rounded-lg bg-[#c62828] px-6 py-3 text-sm font-semibold text-white hover:bg-[#a81d25] transition-colors cursor-pointer"
          >
            Submit Registration
          </button>
        </div>
      </form>
    </div>
  )
}
