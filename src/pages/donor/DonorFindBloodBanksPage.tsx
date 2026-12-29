import { useState } from 'react'
import { CalendarCheck, CheckCircle2, MapPin, Search, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { VerificationBadge } from '../../components/StatusBadges'
import { calculateDistanceKm } from '../../lib/indiaLocations'
import { useApp } from '../../services/appContext'

export function DonorFindBloodBanksPage() {
  const { state, updateDonorProfile } = useApp()
  const donor = state.donorProfile
  const [search, setSearch] = useState('')

  const banks = state.bloodBanks
    .filter((b) => b.verificationStatus === 'verified')
    .filter((b) =>
      `${b.name} ${b.location.city} ${b.location.state} ${b.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .map((b) => ({
      bank: b,
      dist: calculateDistanceKm(
        donor.location.lat,
        donor.location.lng,
        b.location.lat,
        b.location.lng
      ),
    }))
    .sort((a, b) => a.dist - b.dist)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Find Blood Banks"
        description="Browse verified blood banks near you and set your preferred blood bank."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search verified blood banks by name, city, or state..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#c62828] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {banks.map(({ bank, dist }) => {
          const isPreferred = donor.preferredBloodBankId === bank.id
          return (
            <div
              key={bank.id}
              className={`rounded-xl border bg-white p-5 shadow-xs flex flex-col justify-between gap-4 ${
                isPreferred ? 'border-[#c62828] ring-2 ring-[#c62828]/10' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-base font-bold text-[#172b4d]">
                      {bank.name}
                    </h2>
                    <VerificationBadge status={bank.verificationStatus} />
                  </div>
                  {isPreferred && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#c62828]">
                      <Star className="h-3 w-3 fill-[#c62828]" />
                      Preferred
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {bank.category} · {bank.operatingHours}{' '}
                  {bank.is24x7 ? '(24×7)' : ''}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-[#c62828]" />
                  {bank.location.city}, {bank.location.state} · {dist} km away
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateDonorProfile({ preferredBloodBankId: bank.id })
                  }
                  disabled={isPreferred}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#172b4d] hover:bg-slate-50 disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-800 cursor-pointer"
                >
                  {isPreferred ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Preferred Bank
                    </>
                  ) : (
                    <>
                      <Star className="h-3.5 w-3.5" />
                      Set as Preferred
                    </>
                  )}
                </button>
                <Link
                  to={`/donor/appointments?bankId=${bank.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#c62828] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#a81d25]"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />
                  Book Slot
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
