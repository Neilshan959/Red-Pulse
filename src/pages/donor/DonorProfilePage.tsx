import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { LocationPicker } from '../../components/LocationPicker'
import { PageHeader } from '../../components/PageHeader'
import { useApp } from '../../services/appContext'
import { BLOOD_GROUPS, type BloodGroup, type DonorProfile, type LocationData } from '../../types'

export function DonorProfilePage() {
  const { state, updateDonorProfile } = useApp()
  const donor = state.donorProfile

  const [name, setName] = useState(donor.name)
  const [phone, setPhone] = useState(donor.phone)
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(donor.bloodGroup)
  const [dateOfBirth, setDateOfBirth] = useState(donor.dateOfBirth)
  const [gender, setGender] = useState<DonorProfile['gender']>(donor.gender)
  const [weightKg, setWeightKg] = useState(donor.weightKg)
  const [availableToDonate, setAvailableToDonate] = useState(
    donor.availableToDonate
  )
  const [location, setLocation] = useState<LocationData>(donor.location)
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateDonorProfile({
      name,
      phone,
      bloodGroup,
      dateOfBirth,
      gender,
      weightKg,
      availableToDonate,
      location,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <PageHeader
        title="Donor Profile & Availability"
        description="Update your personal details, blood group, and voluntary donation availability."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Blood Group
            </label>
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
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Date of Birth
            </label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) =>
                setGender(e.target.value as DonorProfile['gender'])
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Weight (kg)
            </label>
            <input
              type="number"
              min={30}
              max={200}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={availableToDonate}
            onChange={(e) => setAvailableToDonate(e.target.checked)}
            className="h-4 w-4 accent-[#c62828]"
          />
          <span>
            I am currently available for voluntary blood donation requests.
          </span>
        </label>
      </div>

      <LocationPicker value={location} onChange={setLocation} />

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Profile saved
          </span>
        )}
        <button
          type="submit"
          className="rounded-lg bg-[#c62828] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] cursor-pointer"
        >
          Save Changes
        </button>
      </div>
    </form>
  )
}
