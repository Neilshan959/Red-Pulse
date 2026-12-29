/**
 * Future Supabase Integration Boundary
 * ------------------------------------
 * This frontend prototype uses local React state persisted to localStorage.
 * When connecting Supabase in a later step:
 * 1. Install `@supabase/supabase-js`.
 * 2. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (gitignored).
 * 3. Replace the local handlers in `src/services/appContext.tsx` with authenticated
 *    Supabase queries guarded by Row Level Security (RLS) policies on Postgres tables:
 *    - profiles (role, verification_status)
 *    - hospitals, blood_banks, blood_inventory
 *    - blood_requests, request_inquiries, request_timeline
 *    - donor_profiles (strict RLS), appointments, donation_history
 *    - notifications, audit_logs
 */

export const BACKEND_MODE = 'DEMO_LOCAL_STORAGE' as const

export const SUPABASE_CONFIG_STATUS = {
  configured: false,
  urlSet: Boolean(import.meta.env.VITE_SUPABASE_URL),
  anonKeySet: Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY),
  note: 'Using fictional local demo data. No real backend or patient records are connected.',
}
