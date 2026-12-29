# REDPULSE – Blood Coordination Platform (Prototype Website)

Converted directly from the existing REDPULSE Figma Make prototype design system (`#c62828` red, `#172b4d` navy, `#f8fafc` background, `Manrope` headings, `DM Sans` body text).

> **Simulated Prototype Notice:** All data is fictional demo data persisted locally in `localStorage`. No real medical backend or live Supabase instance is connected yet. Placeholder integration helpers live in `src/lib/supabasePlaceholder.ts`.

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **React Router DOM v7**
- **Lucide React**
- **Leaflet + OpenStreetMap** (interactive location picker)
- **Recharts** (admin analytics & reports)
- **React Hook Form + Zod**

## Implemented Workspaces & Screens

### 1. Public Website
- Landing Page (`/`)
- About Us (`/about`)
- How It Works (`/how-it-works`)
- FAQs (`/faqs`)
- Contact Us (`/contact`)
- Demo Login (`/login`)
- Role Selection & Registration (`/register`) with verification-pending state for hospitals and blood banks

### 2. Hospital Workspace (`/hospital/*`)
- Hospital Dashboard
- Create Blood Request (automatic urgency calculation — no manual urgency dropdown)
- Find Blood Banks & Search Results (Level 1 verified blood banks first)
- Hospital Network & Incoming Coordination Requests (Level 2 authorized blood centres/approved storage fallback only; no Level 3)
- My Requests & Request Tracking (timeline, cancel, hospital receipt confirmation for `Fulfilled`)
- Request History
- Notifications & Profile/Settings (with `LocationPicker`)

### 3. Blood Bank Workspace (`/blood-bank/*`)
- Blood Bank Dashboard
- Inventory Management (add, edit, delete, physical staff confirmation)
- Incoming Blood Requests (auto-sorted Emergency first)
- Request Details (Accept, Reject, Confirm Physical Availability)
- Donor Applications & Registry (privacy-aware)
- Appointments (Confirm, Complete, Cancel)
- Notifications & Profile/Settings

### 4. Donor Workspace (`/donor/*`)
- Donor Dashboard (blood group, availability toggle, preferred blood bank)
- Donor Profile & Availability (`LocationPicker`)
- Find Blood Banks & Set Preferred Blood Bank
- Appointment Booking & Management
- Donation History & Certificate References
- Privacy & Consent Settings (including Stop Sharing for consent-based live location)
- Notifications

### 5. Admin Workspace (`/admin/*`)
- Admin Dashboard (KPIs, stock chart, verification queue)
- Hospital Verification (Approve, Reject, Suspend)
- Blood Bank Verification (Approve, Reject, Suspend)
- User Management (search, filter, Enable/Disable)
- Blood Request Monitoring
- Inventory Monitoring (reported vs staff-confirmed)
- Reports & Analytics (Recharts + CSV export)
- Audit Logs
- Platform Settings & Notifications

## Key Workflow Rules

- **Automatic Urgency Calculation** (`src/lib/urgency.ts`):
  - **ROUTINE** (> 24h remaining) — Green
  - **URGENT** (6–24h remaining) — Orange
  - **EMERGENCY** (0–6h remaining) — Red
  - **EXPIRED** (past required time) — Grey
- **2-Level Matching Only**: Level 1 searches verified blood banks first; Level 2 falls back to verified hospitals with authorized blood centres/approved storage arrangements. No Level 3 escalation exists.
- **Role Isolation**: `WorkspaceLayout` restricts each workspace to its authorized role.
- **Location Features** (`src/components/LocationPicker.tsx`): India default, all 28 states & 8 Union Territories, district, city, PIN code, full address, GPS permission, lat/lng, Leaflet + OpenStreetMap map with marker, manual editing, consent-based live sharing, and **Stop Sharing**.

## Demo Login Accounts

Visit `/login` and click any one-click demo role button:
- **Hospital:** `hospital@redpulse.demo`
- **Blood Bank:** `bloodbank@redpulse.demo`
- **Donor:** `donor@redpulse.demo`
- **Admin:** `admin@redpulse.demo`

## Development & Build

```bash
npm install
npm run dev
npm run build
npm run preview
```
