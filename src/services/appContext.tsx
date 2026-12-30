import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'
import type {
  AppState,
  Appointment,
  BloodComponent,
  BloodGroup,
  BloodRequest,
  DonorProfile,
  InventoryItem,
  LocationData,
  PlatformSettings,
  RequestStatus,
  UserAccount,
  UserRole,
  VerificationStatus,
} from '../types'
import { INITIAL_STATE } from './seedData'

const STORAGE_KEY = 'redpulse_demo_state_v1'

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_STATE
    const parsed = JSON.parse(raw) as AppState
    if (!parsed || !Array.isArray(parsed.requests)) return INITIAL_STATE
    return parsed
  } catch {
    return INITIAL_STATE
  }
}

interface RegisterPayload {
  name: string
  email: string
  phone: string
  role: UserRole
  organizationName?: string
  registrationNo?: string
  bloodGroup?: BloodGroup
  location: LocationData
  hasAuthorizedBloodCentre?: boolean
  storageArrangement?: string
}

interface CreateRequestPayload {
  bloodGroup: BloodGroup
  component: BloodComponent
  unitsRequired: number
  requiredBy: string
  patientReference: string
  department?: string
  location: LocationData
  notes?: string
}

interface AppContextValue {
  state: AppState
  demoLogin: (role: UserRole, email?: string) => UserAccount
  loginWithSupabase: (email: string, password: string) => Promise<UserAccount>
  registerAccount: (payload: RegisterPayload) => UserAccount
  logout: () => void
  resetDemoData: () => void

  // Blood Requests & Workflow
  createBloodRequest: (payload: CreateRequestPayload) => BloodRequest
  sendInquiry: (
    requestId: string,
    targetType: 'blood_bank' | 'hospital',
    targetId: string,
    targetName: string,
    level: 1 | 2,
    message?: string
  ) => void
  respondToInquiry: (
    requestId: string,
    inquiryId: string,
    decision: 'Accepted' | 'Rejected' | 'Availability Confirmed',
    offeredUnits?: number,
    message?: string
  ) => void
  updateRequestStatus: (
    requestId: string,
    status: RequestStatus,
    note?: string
  ) => void
  confirmHospitalFulfillment: (requestId: string) => void

  // Blood Bank Inventory
  upsertInventoryItem: (
    item: Omit<InventoryItem, 'id' | 'lastUpdated'> & { id?: string }
  ) => void
  deleteInventoryItem: (id: string) => void

  // Donor & Appointments
  updateDonorProfile: (updates: Partial<DonorProfile>) => void
  bookAppointment: (
    payload: Omit<Appointment, 'id' | 'donorId' | 'donorName' | 'donorBloodGroup' | 'status' | 'createdAt'>
  ) => Appointment
  updateAppointmentStatus: (
    id: string,
    status: Appointment['status']
  ) => void

  // Admin
  updateHospitalVerification: (id: string, status: VerificationStatus) => void
  updateBloodBankVerification: (id: string, status: VerificationStatus) => void
  toggleUserActive: (id: string) => void
  updateSettings: (updates: Partial<PlatformSettings>) => void

  // Notifications
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: (role: UserRole) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const uid = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())

  // Restore the Supabase session when the app opens or refreshes.
  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setTimeout(async () => {
          if (!session?.user) {
            setState((prev) => ({
              ...prev,
              currentUser: null,
            }))
            return
          }

          const { data: profile, error } = await supabase
            .from('profiles')
            .select('id, full_name, phone, role')
            .eq('id', session.user.id)
            .single()

          if (error || !profile) {
            console.error('Could not restore user profile:', error)
            return
          }

          const user: UserAccount = {
            id: profile.id,
            name: profile.full_name,
            email: session.user.email ?? '',
            role: profile.role as UserRole,
            phone: profile.phone ?? '',
            verificationStatus:
              profile.role === 'donor' ? 'verified' : 'pending',
            active: true,
            createdAt: session.user.created_at,
          }

          setState((prev) => ({
            ...prev,
            currentUser: user,
          }))
        }, 0)
      })

    return () => subscription.unsubscribe()
  }, [])

  // Keep the existing local state persistence.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors in demo mode.
    }
  }, [state])

  const appendAudit = (
    prev: AppState,
    action: string,
    target: string,
    details: string,
    severity: 'low' | 'medium' | 'high' = 'low'
  ): AppState['auditLogs'] => [
    {
      id: uid('aud'),
      timestamp: new Date().toISOString(),
      actorName: prev.currentUser?.name ?? 'Guest User',
      actorRole: (prev.currentUser?.role ?? 'system') as UserRole | 'system',
      action,
      target,
      details,
      severity,
    },
    ...prev.auditLogs,
  ].slice(0, 100)

  const appendNotification = (
    prev: AppState,
    role: UserRole | 'all',
    title: string,
    message: string,
    type: 'info' | 'warning' | 'emergency' | 'success',
    link?: string
  ) => [
    {
      id: uid('notif'),
      role,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
      link,
    },
    ...prev.notifications,
  ]

  const demoLogin = (role: UserRole, email?: string): UserAccount => {
    const matched =
      (email
        ? state.users.find(
            (u) => u.email.toLowerCase() === email.toLowerCase() && u.role === role
          )
        : undefined) ??
      state.users.find((u) => u.role === role && u.verificationStatus === 'verified') ??
      state.users.find((u) => u.role === role) ??
      state.users[0]

    setState((prev) => ({
      ...prev,
      currentUser: matched,
      auditLogs: [
        {
          id: uid('aud'),
          timestamp: new Date().toISOString(),
          actorName: matched.name,
          actorRole: matched.role,
          action: 'DEMO_LOGIN',
          target: matched.email,
          details: `Signed into ${matched.role} workspace (demo mode).`,
          severity: 'low' as const,
        },
        ...prev.auditLogs,
      ].slice(0, 100),
    }))
    return matched
  }

  // Sign in using Supabase.
  const loginWithSupabase = async (
    email: string,
    password: string
  ): Promise<UserAccount> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    if (!data.user) {
      throw new Error('Login failed. User not found.')
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role')
      .eq('id', data.user.id)
      .single()

    if (profileError || !profile) {
      await supabase.auth.signOut()
      throw new Error('Could not load your user profile.')
    }

    const user: UserAccount = {
      id: profile.id,
      name: profile.full_name,
      email: data.user.email ?? email,
      role: profile.role as UserRole,
      phone: profile.phone ?? '',
      verificationStatus:
        profile.role === 'donor' ? 'verified' : 'pending',
      active: true,
      createdAt: data.user.created_at,
    }

    setState((prev) => ({
      ...prev,
      currentUser: user,
    }))

    return user
  }

  // Existing demo registration function.
  const registerAccount = (payload: RegisterPayload): UserAccount => {
    const isInstitutional =
      payload.role === 'hospital' || payload.role === 'blood_bank'
    const orgId = isInstitutional
      ? uid(payload.role === 'hospital' ? 'hosp' : 'bb')
      : undefined

    const newUser: UserAccount = {
      id: uid('usr'),
      name: payload.name,
      email: payload.email,
      role: payload.role,
      organizationId: orgId,
      organizationName: payload.organizationName,
      verificationStatus: isInstitutional ? 'pending' : 'verified',
      phone: payload.phone,
      active: true,
      createdAt: new Date().toISOString(),
    }

    setState((prev) => {
      const next: AppState = {
        ...prev,
        currentUser: newUser,
        users: [newUser, ...prev.users],
        notifications: appendNotification(
          prev,
          'admin',
          isInstitutional
            ? `New ${payload.role === 'hospital' ? 'Hospital' : 'Blood Bank'} Registration`
            : 'New Donor Registered',
          `${payload.organizationName || payload.name} registered and is ${
            isInstitutional ? 'awaiting verification.' : 'active.'
          }`,
          isInstitutional ? 'warning' : 'info',
          payload.role === 'hospital' ? '/admin/hospitals' : '/admin/blood-banks'
        ),
        auditLogs: appendAudit(
          prev,
          'ACCOUNT_REGISTERED',
          payload.organizationName || payload.email,
          `Created ${payload.role} account (${newUser.verificationStatus}).`,
          isInstitutional ? 'medium' : 'low'
        ),
      }

      if (payload.role === 'hospital' && orgId) {
        next.hospitals = [
          {
            id: orgId,
            name: payload.organizationName || payload.name,
            registrationNo: payload.registrationNo || 'PENDING-REG',
            type: 'Private Multi-Specialty',
            contactPerson: payload.name,
            email: payload.email,
            phone: payload.phone,
            location: payload.location,
            hasAuthorizedBloodCentre: Boolean(payload.hasAuthorizedBloodCentre),
            storageArrangement:
              payload.storageArrangement || 'Under verification review',
            verificationStatus: 'pending',
            submittedAt: new Date().toISOString(),
          },
          ...prev.hospitals,
        ]
      }

      if (payload.role === 'blood_bank' && orgId) {
        next.bloodBanks = [
          {
            id: orgId,
            name: payload.organizationName || payload.name,
            licenseNo: payload.registrationNo || 'PENDING-LIC',
            category: 'Charitable Trust',
            contactPerson: payload.name,
            email: payload.email,
            phone: payload.phone,
            location: payload.location,
            operatingHours: '09:00 AM – 08:00 PM',
            is24x7: false,
            verificationStatus: 'pending',
            lastInventoryUpdate: new Date().toISOString(),
            submittedAt: new Date().toISOString(),
          },
          ...prev.bloodBanks,
        ]
      }

      if (payload.role === 'donor') {
        next.donorProfile = {
          ...prev.donorProfile,
          id: newUser.id,
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          bloodGroup: payload.bloodGroup || 'O+',
          location: payload.location,
        }
      }

      return next
    })

    return newUser
  }

  // Sign out from Supabase and clear the active user.
  const logout = () => {
    void supabase.auth.signOut()
    setState((prev) => ({
      ...prev,
      currentUser: null,
    }))
  }

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY)
    setState(INITIAL_STATE)
  }

  const createBloodRequest = (payload: CreateRequestPayload): BloodRequest => {
    const hospitalId = state.currentUser?.organizationId || 'hosp-1'
    const hospitalName =
      state.hospitals.find((h) => h.id === hospitalId)?.name ||
      state.currentUser?.organizationName ||
      'Aster City Medical Centre'
    const refNumber = 1050 + state.requests.length + 1

    const newReq: BloodRequest = {
      id: uid('req'),
      referenceCode: `RP-2026-${refNumber}`,
      hospitalId,
      hospitalName,
      bloodGroup: payload.bloodGroup,
      component: payload.component,
      unitsRequired: payload.unitsRequired,
      requiredBy: payload.requiredBy,
      patientReference: payload.patientReference,
      department: payload.department,
      location: payload.location,
      notes: payload.notes,
      status: 'Searching',
      matchLevel: 1,
      inquiries: [],
      timeline: [
        {
          id: uid('tl'),
          timestamp: new Date().toISOString(),
          title: 'Request Created',
          description: `Requested ${payload.unitsRequired} unit(s) of ${payload.bloodGroup} ${payload.component}. Urgency auto-calculated from required-by time.`,
          actor: state.currentUser?.name || hospitalName,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
      notifications: appendNotification(
        prev,
        'blood_bank',
        `New Blood Request: ${newReq.referenceCode}`,
        `${hospitalName} is searching for ${newReq.unitsRequired} unit(s) of ${newReq.bloodGroup} ${newReq.component}.`,
        'info',
        `/blood-bank/requests/${newReq.id}`
      ),
      auditLogs: appendAudit(
        prev,
        'REQUEST_CREATED',
        newReq.referenceCode,
        `${newReq.bloodGroup} ${newReq.component} x${newReq.unitsRequired}`,
        'medium'
      ),
    }))

    return newReq
  }

  const sendInquiry = (
    requestId: string,
    targetType: 'blood_bank' | 'hospital',
    targetId: string,
    targetName: string,
    level: 1 | 2,
    message?: string
  ) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((req) => {
        if (req.id !== requestId) return req
        const alreadySent = req.inquiries.some(
          (i) => i.targetId === targetId && i.status === 'Pending'
        )
        if (alreadySent) return req

        return {
          ...req,
          matchLevel: level,
          status:
            req.status === 'Searching' || req.status === 'Availability Found'
              ? 'Verification Pending'
              : req.status,
          updatedAt: new Date().toISOString(),
          inquiries: [
            {
              id: uid('inq'),
              requestId,
              targetType,
              targetId,
              targetName,
              level,
              status: 'Pending',
              message:
                message ||
                (level === 1
                  ? 'Please confirm physical unit availability and cold-chain readiness.'
                  : 'Level 2 fallback: Requesting coordination via authorized blood centre/approved storage.'),
              createdAt: new Date().toISOString(),
            },
            ...req.inquiries,
          ],
          timeline: [
            ...req.timeline,
            {
              id: uid('tl'),
              timestamp: new Date().toISOString(),
              title:
                level === 1
                  ? 'Level 1 Inquiry Sent'
                  : 'Level 2 Coordination Request Sent',
              description: `Sent to ${targetName}. Waiting for manual confirmation.`,
              actor: prev.currentUser?.name || 'Hospital User',
            },
          ],
        }
      }),
      notifications: appendNotification(
        prev,
        targetType === 'blood_bank' ? 'blood_bank' : 'hospital',
        level === 1 ? 'New Availability Inquiry' : 'Incoming Level 2 Coordination Request',
        `Action required on request ${
          prev.requests.find((r) => r.id === requestId)?.referenceCode || requestId
        }.`,
        'warning',
        targetType === 'blood_bank'
          ? `/blood-bank/requests/${requestId}`
          : '/hospital/network'
      ),
      auditLogs: appendAudit(
        prev,
        level === 1 ? 'LEVEL_1_INQUIRY' : 'LEVEL_2_INQUIRY',
        requestId,
        `Sent to ${targetName}`,
        'medium'
      ),
    }))
  }

  const respondToInquiry = (
    requestId: string,
    inquiryId: string,
    decision: 'Accepted' | 'Rejected' | 'Availability Confirmed',
    offeredUnits?: number,
    message?: string
  ) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((req) => {
        if (req.id !== requestId) return req
        const targetInq = req.inquiries.find((i) => i.id === inquiryId)
        let nextStatus: RequestStatus = req.status
        let assignedBBId = req.assignedBloodBankId
        let assignedBBName = req.assignedBloodBankName
        let assignedHospId = req.assignedHospitalId
        let assignedHospName = req.assignedHospitalName

        if (decision === 'Availability Confirmed') {
          nextStatus = 'Confirmed'
          if (targetInq?.targetType === 'blood_bank') {
            assignedBBId = targetInq.targetId
            assignedBBName = targetInq.targetName
          } else if (targetInq?.targetType === 'hospital') {
            assignedHospId = targetInq.targetId
            assignedHospName = targetInq.targetName
          }
        } else if (decision === 'Accepted') {
          nextStatus =
            targetInq?.level === 2 ? 'Transfer Arranged' : 'Availability Found'
          if (targetInq?.targetType === 'blood_bank') {
            assignedBBId = targetInq.targetId
            assignedBBName = targetInq.targetName
          } else if (targetInq?.targetType === 'hospital') {
            assignedHospId = targetInq.targetId
            assignedHospName = targetInq.targetName
          }
        } else if (decision === 'Rejected') {
          const otherActive = req.inquiries.some(
            (i) => i.id !== inquiryId && i.status !== 'Rejected'
          )
          nextStatus = otherActive ? req.status : 'Rejected'
        }

        return {
          ...req,
          status: nextStatus,
          assignedBloodBankId: assignedBBId,
          assignedBloodBankName: assignedBBName,
          assignedHospitalId: assignedHospId,
          assignedHospitalName: assignedHospName,
          updatedAt: new Date().toISOString(),
          inquiries: req.inquiries.map((i) =>
            i.id === inquiryId
              ? {
                  ...i,
                  status: decision,
                  offeredUnits: offeredUnits ?? i.offeredUnits,
                  message: message || i.message,
                  respondedAt: new Date().toISOString(),
                }
              : i
          ),
          timeline: [
            ...req.timeline,
            {
              id: uid('tl'),
              timestamp: new Date().toISOString(),
              title: `Inquiry ${decision}`,
              description: `${targetInq?.targetName || 'Partner'} marked inquiry as ${decision}${
                offeredUnits ? ` (${offeredUnits} units)` : ''
              }.`,
              actor: prev.currentUser?.name || targetInq?.targetName || 'Staff',
            },
          ],
        }
      }),
      notifications: appendNotification(
        prev,
        'hospital',
        `Response Received: ${decision}`,
        `${prev.currentUser?.organizationName || 'Partner'} updated request ${
          prev.requests.find((r) => r.id === requestId)?.referenceCode || ''
        }.`,
        decision === 'Rejected' ? 'warning' : 'success',
        `/hospital/requests/${requestId}`
      ),
      auditLogs: appendAudit(
        prev,
        `INQUIRY_${decision.toUpperCase().replace(/\s+/g, '_')}`,
        requestId,
        message || `Updated inquiry ${inquiryId}`,
        decision === 'Availability Confirmed' ? 'medium' : 'low'
      ),
    }))
  }

  const updateRequestStatus = (
    requestId: string,
    status: RequestStatus,
    note?: string
  ) => {
    if (status === 'Fulfilled') return

    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status,
              updatedAt: new Date().toISOString(),
              timeline: [
                ...req.timeline,
                {
                  id: uid('tl'),
                  timestamp: new Date().toISOString(),
                  title: `Status Updated to ${status}`,
                  description: note || `Updated by ${prev.currentUser?.name || 'user'}.`,
                  actor: prev.currentUser?.name || 'User',
                },
              ],
            }
          : req
      ),
      auditLogs: appendAudit(
        prev,
        'STATUS_CHANGE',
        requestId,
        `Changed status to ${status}`,
        'low'
      ),
    }))
  }

  const confirmHospitalFulfillment = (requestId: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: 'Fulfilled',
              hospitalConfirmedFulfillment: true,
              updatedAt: new Date().toISOString(),
              timeline: [
                ...req.timeline,
                {
                  id: uid('tl'),
                  timestamp: new Date().toISOString(),
                  title: 'Fulfillment Confirmed by Hospital',
                  description:
                    'Requesting hospital confirmed receipt of blood units and closed the request.',
                  actor: prev.currentUser?.name || req.hospitalName,
                },
              ],
            }
          : req
      ),
      notifications: appendNotification(
        prev,
        'blood_bank',
        'Request Marked Fulfilled',
        `Hospital confirmed delivery for ${
          prev.requests.find((r) => r.id === requestId)?.referenceCode || requestId
        }.`,
        'success'
      ),
      auditLogs: appendAudit(
        prev,
        'HOSPITAL_CONFIRMED_FULFILLMENT',
        requestId,
        'Request closed after hospital receipt confirmation.',
        'medium'
      ),
    }))
  }

  const upsertInventoryItem = (
    item: Omit<InventoryItem, 'id' | 'lastUpdated'> & { id?: string }
  ) => {
    const nowIso = new Date().toISOString()

    setState((prev) => {
      const exists = item.id && prev.inventory.some((i) => i.id === item.id)
      const nextInventory = exists
        ? prev.inventory.map((i) =>
            i.id === item.id ? { ...i, ...item, lastUpdated: nowIso } : i
          )
        : [{ ...item, id: uid('inv'), lastUpdated: nowIso }, ...prev.inventory]

      return {
        ...prev,
        inventory: nextInventory,
        bloodBanks: prev.bloodBanks.map((bb) =>
          bb.id === item.bloodBankId
            ? { ...bb, lastInventoryUpdate: nowIso }
            : bb
        ),
        auditLogs: appendAudit(
          prev,
          exists ? 'INVENTORY_UPDATED' : 'INVENTORY_ADDED',
          `${item.bloodGroup} ${item.component}`,
          `Set available units to ${item.unitsAvailable} (Confirmed: ${
            item.confirmedByStaff ? 'Yes' : 'No'
          }).`,
          'low'
        ),
      }
    })
  }

  const deleteInventoryItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((i) => i.id !== id),
      auditLogs: appendAudit(
        prev,
        'INVENTORY_REMOVED',
        id,
        'Removed inventory batch entry.',
        'low'
      ),
    }))
  }

  const updateDonorProfile = (updates: Partial<DonorProfile>) => {
    setState((prev) => ({
      ...prev,
      donorProfile: {
        ...prev.donorProfile,
        ...updates,
        privacy: updates.privacy
          ? { ...prev.donorProfile.privacy, ...updates.privacy }
          : prev.donorProfile.privacy,
        location: updates.location
          ? { ...prev.donorProfile.location, ...updates.location }
          : prev.donorProfile.location,
      },
      auditLogs: appendAudit(
        prev,
        'DONOR_PROFILE_UPDATED',
        prev.donorProfile.name,
        'Updated donor preferences or availability.',
        'low'
      ),
    }))
  }

  const bookAppointment = (
    payload: Omit<
      Appointment,
      'id' | 'donorId' | 'donorName' | 'donorBloodGroup' | 'status' | 'createdAt'
    >
  ): Appointment => {
    const apt: Appointment = {
      ...payload,
      id: uid('apt'),
      donorId: state.donorProfile.id,
      donorName: state.donorProfile.name,
      donorBloodGroup: state.donorProfile.bloodGroup,
      status: 'Scheduled',
      createdAt: new Date().toISOString(),
    }

    setState((prev) => ({
      ...prev,
      appointments: [apt, ...prev.appointments],
      notifications: appendNotification(
        prev,
        'blood_bank',
        'New Donor Appointment',
        `${apt.donorName} (${apt.donorBloodGroup}) booked ${apt.date} at ${apt.timeSlot}.`,
        'info',
        '/blood-bank/appointments'
      ),
      auditLogs: appendAudit(
        prev,
        'APPOINTMENT_BOOKED',
        apt.bloodBankName,
        `Booked slot on ${apt.date} (${apt.timeSlot}).`,
        'low'
      ),
    }))

    return apt
  }

  const updateAppointmentStatus = (
    id: string,
    status: Appointment['status']
  ) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
      notifications: appendNotification(
        prev,
        'donor',
        `Appointment ${status}`,
        `Your appointment status has been updated to ${status}.`,
        status === 'Cancelled' ? 'warning' : 'success',
        '/donor/appointments'
      ),
    }))
  }

  const updateHospitalVerification = (
    id: string,
    status: VerificationStatus
  ) => {
    setState((prev) => ({
      ...prev,
      hospitals: prev.hospitals.map((h) =>
        h.id === id
          ? {
              ...h,
              verificationStatus: status,
              verifiedAt:
                status === 'verified' ? new Date().toISOString() : h.verifiedAt,
            }
          : h
      ),
      users: prev.users.map((u) =>
        u.organizationId === id ? { ...u, verificationStatus: status } : u
      ),
      auditLogs: appendAudit(
        prev,
        'HOSPITAL_VERIFICATION',
        id,
        `Set hospital verification status to ${status}.`,
        'high'
      ),
    }))
  }

  const updateBloodBankVerification = (
    id: string,
    status: VerificationStatus
  ) => {
    setState((prev) => ({
      ...prev,
      bloodBanks: prev.bloodBanks.map((b) =>
        b.id === id
          ? {
              ...b,
              verificationStatus: status,
              verifiedAt:
                status === 'verified' ? new Date().toISOString() : b.verifiedAt,
            }
          : b
      ),
      users: prev.users.map((u) =>
        u.organizationId === id ? { ...u, verificationStatus: status } : u
      ),
      auditLogs: appendAudit(
        prev,
        'BLOOD_BANK_VERIFICATION',
        id,
        `Set blood bank verification status to ${status}.`,
        'high'
      ),
    }))
  }

  const toggleUserActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === id ? { ...u, active: !u.active } : u
      ),
      auditLogs: appendAudit(
        prev,
        'USER_STATUS_TOGGLED',
        id,
        'Toggled user active status.',
        'medium'
      ),
    }))
  }

  const updateSettings = (updates: Partial<PlatformSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
      auditLogs: appendAudit(
        prev,
        'SETTINGS_UPDATED',
        'Platform Settings',
        `Updated ${Object.keys(updates).join(', ')}.`,
        'high'
      ),
    }))
  }

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }))
  }

  const markAllNotificationsRead = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.role === role || n.role === 'all' ? { ...n, read: true } : n
      ),
    }))
  }

  return (
    <AppContext.Provider
      value={{
        state,
        demoLogin,
        loginWithSupabase,
        registerAccount,
        logout,
        resetDemoData,
        createBloodRequest,
        sendInquiry,
        respondToInquiry,
        updateRequestStatus,
        confirmHospitalFulfillment,
        upsertInventoryItem,
        deleteInventoryItem,
        updateDonorProfile,
        bookAppointment,
        updateAppointmentStatus,
        updateHospitalVerification,
        updateBloodBankVerification,
        toggleUserActive,
        updateSettings,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>')
  }
  return ctx
}