import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { Crosshair, MapPin, Radio, ShieldAlert, Square } from 'lucide-react'
import {
  INDIA_STATES_AND_UTS,
  getCenterForState,
  getDistrictsForState,
} from '../lib/indiaLocations'
import type { LocationData } from '../types'

// Fix default Leaflet marker icons when bundled with Vite
const markerIcon = L.divIcon({
  className: 'redpulse-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;background:#c62828;transform:rotate(-45deg);border:3px solid #ffffff;box-shadow:0 4px 10px rgba(23,43,77,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#fff;transform:rotate(45deg);"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
})

interface LocationPickerProps {
  value: LocationData
  onChange: (next: LocationData) => void
  showLiveSharing?: boolean
  mapHeightClass?: string
}

export function LocationPicker({
  value,
  onChange,
  showLiveSharing = true,
  mapHeightClass = 'h-64',
}: LocationPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const watchIdRef = useRef<number | null>(null)

  const [gpsStatus, setGpsStatus] = useState<string | null>(null)
  const [liveActive, setLiveActive] = useState(Boolean(value.liveSharingConsent))
  const [consentChecked, setConsentChecked] = useState(Boolean(value.liveSharingConsent))

  const districts = getDistrictsForState(value.state)

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current).setView([value.lat, value.lng], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    const marker = L.marker([value.lat, value.lng], {
      icon: markerIcon,
      draggable: true,
    }).addTo(map)

    marker.on('dragend', () => {
      const pos = marker.getLatLng()
      onChange({
        ...value,
        lat: Number(pos.lat.toFixed(6)),
        lng: Number(pos.lng.toFixed(6)),
      })
    })

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng)
      onChange({
        ...value,
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      })
    })

    mapInstanceRef.current = map
    markerRef.current = marker

    return () => {
      map.remove()
      mapInstanceRef.current = null
      markerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync map marker when coordinates change externally
  useEffect(() => {
    const map = mapInstanceRef.current
    const marker = markerRef.current
    if (!map || !marker) return
    if (Number.isFinite(value.lat) && Number.isFinite(value.lng)) {
      marker.setLatLng([value.lat, value.lng])
      map.panTo([value.lat, value.lng], { animate: true })
    }
  }, [value.lat, value.lng])

  // Stop watchPosition on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  const requestGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by your browser.')
      return
    }
    setGpsStatus('Requesting GPS permission...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6))
        const lng = Number(pos.coords.longitude.toFixed(6))
        onChange({ ...value, lat, lng })
        setGpsStatus(`Location updated via GPS (${lat}, ${lng}).`)
      },
      (err) => {
        setGpsStatus(`GPS unavailable: ${err.message}. You can drag the pin manually.`)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const startLiveSharing = () => {
    if (!consentChecked) {
      setGpsStatus('Explicit consent is required before starting live location sharing.')
      return
    }
    if (!navigator.geolocation) {
      setGpsStatus('Browser geolocation unavailable; live sharing simulated locally.')
      setLiveActive(true)
      onChange({
        ...value,
        liveSharingConsent: true,
        lastSharedAt: new Date().toISOString(),
      })
      return
    }

    setLiveActive(true)
    setGpsStatus('Consent-based live location sharing is active.')
    onChange({
      ...value,
      liveSharingConsent: true,
      lastSharedAt: new Date().toISOString(),
    })

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        onChange({
          ...value,
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          liveSharingConsent: true,
          lastSharedAt: new Date().toISOString(),
        })
      },
      () => {
        // Keep simulated active flag without blocking
      },
      { enableHighAccuracy: false, maximumAge: 15000 }
    )
  }

  const stopLiveSharing = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    setLiveActive(false)
    setGpsStatus('Live location sharing stopped.')
    onChange({ ...value, liveSharingConsent: false })
  }

  const handleStateChange = (newState: string) => {
    const newDistricts = getDistrictsForState(newState)
    const [lat, lng] = getCenterForState(newState)
    onChange({
      ...value,
      state: newState,
      district: newDistricts[0] ?? '',
      lat,
      lng,
    })
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#c62828]" />
          <h3 className="font-heading text-sm font-bold text-[#172b4d]">
            Location &amp; Map Coordinates
          </h3>
        </div>
        <button
          type="button"
          onClick={requestGpsLocation}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#172b4d]/20 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#172b4d] hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Crosshair className="h-3.5 w-3.5 text-[#c62828]" />
          Use Browser GPS
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Country</label>
          <input
            type="text"
            value={value.country || 'India'}
            onChange={(e) => onChange({ ...value, country: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            State / Union Territory *
          </label>
          <select
            value={value.state}
            onChange={(e) => handleStateChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
          >
            {INDIA_STATES_AND_UTS.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name} ({s.type === 'Union Territory' ? 'UT' : 'State'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">District *</label>
          {districts.length > 0 ? (
            <select
              value={value.district}
              onChange={(e) => onChange({ ...value, district: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={value.district}
              onChange={(e) => onChange({ ...value, district: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none"
            />
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">City *</label>
          <input
            type="text"
            value={value.city}
            onChange={(e) => onChange({ ...value, city: e.target.value })}
            placeholder="e.g. Bengaluru"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">PIN Code *</label>
          <input
            type="text"
            maxLength={6}
            value={value.pinCode}
            onChange={(e) =>
              onChange({ ...value, pinCode: e.target.value.replace(/\D/g, '') })
            }
            placeholder="6-digit PIN"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Latitude / Longitude
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              step="0.0001"
              value={value.lat}
              onChange={(e) =>
                onChange({ ...value, lat: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-[#172b4d] focus:border-[#c62828] focus:outline-none"
              aria-label="Latitude"
            />
            <input
              type="number"
              step="0.0001"
              value={value.lng}
              onChange={(e) =>
                onChange({ ...value, lng: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-[#172b4d] focus:border-[#c62828] focus:outline-none"
              aria-label="Longitude"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Complete Address *
        </label>
        <input
          type="text"
          value={value.address}
          onChange={(e) => onChange({ ...value, address: e.target.value })}
          placeholder="Street, building, landmark"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172b4d] focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
        />
      </div>

      <div>
        <div
          ref={mapContainerRef}
          className={`w-full overflow-hidden rounded-xl border border-slate-200 ${mapHeightClass}`}
        />
        <p className="mt-1.5 text-[11px] text-slate-500">
          Click on the OpenStreetMap or drag the red marker to adjust coordinates manually.
        </p>
      </div>

      {gpsStatus && (
        <p className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700">
          {gpsStatus}
        </p>
      )}

      {showLiveSharing && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#c62828]"
              />
              <span>
                <span className="font-semibold text-[#172b4d]">
                  Consent-based live location sharing:
                </span>{' '}
                I explicitly consent to share my current coordinates during active coordination. REDPULSE never tracks location without consent.
              </span>
            </label>
            {liveActive ? (
              <button
                type="button"
                onClick={stopLiveSharing}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#a81d25] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c62828] transition-colors cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" />
                Stop Sharing
              </button>
            ) : (
              <button
                type="button"
                onClick={startLiveSharing}
                disabled={!consentChecked}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#172b4d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172b4d]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5" />
                Start Sharing
              </button>
            )}
          </div>
          {liveActive && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Live location sharing active · Click &ldquo;Stop Sharing&rdquo; anytime to revoke.
            </div>
          )}
          {!consentChecked && !liveActive && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldAlert className="h-3.5 w-3.5" />
              Location tracking is disabled until you check consent.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
