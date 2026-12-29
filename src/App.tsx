import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  ClipboardList,
  Droplet,
  FileClock,
  HeartHandshake,
  History,
  LayoutDashboard,
  MapPin,
  Network,
  Package,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
} from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { NotificationsView } from './components/NotificationsView'
import { PublicLayout } from './layouts/PublicLayout'
import { WorkspaceLayout, type SidebarItem } from './layouts/WorkspaceLayout'
import { AppProvider } from './services/appContext'

// Public Pages
import { AboutPage } from './pages/public/AboutPage'
import { ContactPage } from './pages/public/ContactPage'
import { FaqsPage } from './pages/public/FaqsPage'
import { HomePage } from './pages/public/HomePage'
import { HowItWorksPage } from './pages/public/HowItWorksPage'
import { LoginPage } from './pages/public/LoginPage'
import { RegisterPage } from './pages/public/RegisterPage'
import { NotFoundPage } from './pages/NotFoundPage'

// Hospital Pages
import { CreateRequestPage } from './pages/hospital/CreateRequestPage'
import { HospitalDashboard } from './pages/hospital/HospitalDashboard'
import { HospitalNetworkPage } from './pages/hospital/HospitalNetworkPage'
import { HospitalProfilePage } from './pages/hospital/HospitalProfilePage'
import { MyRequestsPage } from './pages/hospital/MyRequestsPage'
import { RequestHistoryPage } from './pages/hospital/RequestHistoryPage'
import { RequestTrackingPage } from './pages/hospital/RequestTrackingPage'
import { SearchBloodBanksPage } from './pages/hospital/SearchBloodBanksPage'

// Blood Bank Pages
import { BloodBankAppointmentsPage } from './pages/bloodbank/BloodBankAppointmentsPage'
import { BloodBankDashboard } from './pages/bloodbank/BloodBankDashboard'
import { BloodBankProfilePage } from './pages/bloodbank/BloodBankProfilePage'
import { BloodBankRequestDetailsPage } from './pages/bloodbank/BloodBankRequestDetailsPage'
import { DonorApplicationsPage } from './pages/bloodbank/DonorApplicationsPage'
import { IncomingRequestsPage } from './pages/bloodbank/IncomingRequestsPage'
import { InventoryManagementPage } from './pages/bloodbank/InventoryManagementPage'

// Donor Pages
import { DonationHistoryPage } from './pages/donor/DonationHistoryPage'
import { DonorAppointmentsPage } from './pages/donor/DonorAppointmentsPage'
import { DonorDashboard } from './pages/donor/DonorDashboard'
import { DonorFindBloodBanksPage } from './pages/donor/DonorFindBloodBanksPage'
import { DonorPrivacyPage } from './pages/donor/DonorPrivacyPage'
import { DonorProfilePage } from './pages/donor/DonorProfilePage'

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminInventoryMonitoringPage } from './pages/admin/AdminInventoryMonitoringPage'
import { AdminReportsPage } from './pages/admin/AdminReportsPage'
import { AdminRequestMonitoringPage } from './pages/admin/AdminRequestMonitoringPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'
import { AuditLogsPage } from './pages/admin/AuditLogsPage'
import { BloodBankVerificationPage } from './pages/admin/BloodBankVerificationPage'
import { HospitalVerificationPage } from './pages/admin/HospitalVerificationPage'
import { UserManagementPage } from './pages/admin/UserManagementPage'

const HOSPITAL_NAV: SidebarItem[] = [
  { to: '/hospital/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/hospital/create-request', label: 'Create Request', icon: PlusCircle },
  { to: '/hospital/search-banks', label: 'Find Blood Banks', icon: Search },
  { to: '/hospital/network', label: 'Hospital Network', icon: Network },
  { to: '/hospital/requests', label: 'My Requests', icon: ClipboardList },
  { to: '/hospital/history', label: 'Request History', icon: History },
  { to: '/hospital/notifications', label: 'Notifications', icon: Bell },
  { to: '/hospital/profile', label: 'Profile & Settings', icon: UserCircle },
]

const BLOOD_BANK_NAV: SidebarItem[] = [
  { to: '/blood-bank/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/blood-bank/inventory', label: 'Inventory', icon: Package },
  { to: '/blood-bank/requests', label: 'Incoming Requests', icon: ClipboardList },
  { to: '/blood-bank/donors', label: 'Donor Applications', icon: HeartHandshake },
  { to: '/blood-bank/appointments', label: 'Appointments', icon: CalendarCheck },
  { to: '/blood-bank/notifications', label: 'Notifications', icon: Bell },
  { to: '/blood-bank/profile', label: 'Profile & Settings', icon: UserCircle },
]

const DONOR_NAV: SidebarItem[] = [
  { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/donor/profile', label: 'Donor Profile', icon: UserCircle },
  { to: '/donor/blood-banks', label: 'Find Blood Banks', icon: MapPin },
  { to: '/donor/appointments', label: 'Appointments', icon: CalendarCheck },
  { to: '/donor/history', label: 'Donation History', icon: History },
  { to: '/donor/privacy', label: 'Privacy Settings', icon: ShieldCheck },
  { to: '/donor/notifications', label: 'Notifications', icon: Bell },
]

const ADMIN_NAV: SidebarItem[] = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/hospitals', label: 'Hospital Verification', icon: Building2 },
  { to: '/admin/blood-banks', label: 'Blood Bank Verification', icon: Droplet },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/requests', label: 'Request Monitoring', icon: Activity },
  { to: '/admin/inventory', label: 'Inventory Monitoring', icon: Package },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: FileClock },
  { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
]

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Hospital Workspace */}
          <Route
            path="/hospital"
            element={
              <WorkspaceLayout
                allowedRole="hospital"
                workspaceTitle="Hospital Workspace"
                items={HOSPITAL_NAV}
                notificationsPath="/hospital/notifications"
              />
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<HospitalDashboard />} />
            <Route path="create-request" element={<CreateRequestPage />} />
            <Route path="search-banks" element={<SearchBloodBanksPage />} />
            <Route path="network" element={<HospitalNetworkPage />} />
            <Route path="requests" element={<MyRequestsPage />} />
            <Route path="requests/:id" element={<RequestTrackingPage />} />
            <Route path="history" element={<RequestHistoryPage />} />
            <Route
              path="notifications"
              element={<NotificationsView role="hospital" />}
            />
            <Route path="profile" element={<HospitalProfilePage />} />
          </Route>

          {/* Blood Bank Workspace */}
          <Route
            path="/blood-bank"
            element={
              <WorkspaceLayout
                allowedRole="blood_bank"
                workspaceTitle="Blood Bank Workspace"
                items={BLOOD_BANK_NAV}
                notificationsPath="/blood-bank/notifications"
              />
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<BloodBankDashboard />} />
            <Route path="inventory" element={<InventoryManagementPage />} />
            <Route path="requests" element={<IncomingRequestsPage />} />
            <Route
              path="requests/:id"
              element={<BloodBankRequestDetailsPage />}
            />
            <Route path="donors" element={<DonorApplicationsPage />} />
            <Route
              path="appointments"
              element={<BloodBankAppointmentsPage />}
            />
            <Route
              path="notifications"
              element={<NotificationsView role="blood_bank" />}
            />
            <Route path="profile" element={<BloodBankProfilePage />} />
          </Route>

          {/* Donor Workspace */}
          <Route
            path="/donor"
            element={
              <WorkspaceLayout
                allowedRole="donor"
                workspaceTitle="Donor Workspace"
                items={DONOR_NAV}
                notificationsPath="/donor/notifications"
              />
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DonorDashboard />} />
            <Route path="profile" element={<DonorProfilePage />} />
            <Route path="blood-banks" element={<DonorFindBloodBanksPage />} />
            <Route path="appointments" element={<DonorAppointmentsPage />} />
            <Route path="history" element={<DonationHistoryPage />} />
            <Route path="privacy" element={<DonorPrivacyPage />} />
            <Route
              path="notifications"
              element={<NotificationsView role="donor" />}
            />
          </Route>

          {/* Admin Workspace */}
          <Route
            path="/admin"
            element={
              <WorkspaceLayout
                allowedRole="admin"
                workspaceTitle="Admin Workspace"
                items={ADMIN_NAV}
                notificationsPath="/admin/notifications"
              />
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="hospitals" element={<HospitalVerificationPage />} />
            <Route path="blood-banks" element={<BloodBankVerificationPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="requests" element={<AdminRequestMonitoringPage />} />
            <Route
              path="inventory"
              element={<AdminInventoryMonitoringPage />}
            />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route
              path="notifications"
              element={<NotificationsView role="admin" />}
            />
            <Route
              path="verification"
              element={<Navigate to="/admin/hospitals" replace />}
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
