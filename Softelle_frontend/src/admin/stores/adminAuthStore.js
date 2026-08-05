import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { hashPassword, verifyPassword, generateSalt, generateToken } from '../utils/crypto'
import { api, ApiError } from '../lib/api'

export const ROLES = {
  super_admin: {
    label: 'Super Admin',
    permissions: [
      'dashboard',
      'orders',
      'products',
      'categories',
      'customers',
      'reviews',
      'coupons',
      'notifications',
      'analytics',
      'settings',
      'accounts',
      'inventory',
      'landing',
    ],
  },
  manager: {
    label: 'Manager',
    permissions: [
      'dashboard',
      'orders',
      'products',
      'categories',
      'customers',
      'reviews',
      'coupons',
      'notifications',
      'analytics',
      'inventory',
      'landing',
    ],
  },
  support: {
    label: 'Support',
    permissions: ['dashboard', 'orders', 'customers', 'reviews', 'notifications'],
  },
}

export const SESSION_TTL = 8 * 60 * 60 * 1000
export const MAX_ATTEMPTS = 5
export const ATTEMPT_WINDOW = 15 * 60 * 1000
export const LOCK_WINDOW = 15 * 60 * 1000

export const DEFAULT_CREDENTIALS = {
  email: 'admin@softelle.com',
  password: 'Admin@1234',
}

let seedPromise = null

export const useAdminAuthStore = create(
  persist(
    (set, get) => ({
      status: 'idle',
      admins: [],
      session: null,
      attempts: {},
      audit: [],

      ensureSeeded: async () => {
        if (get().status === 'ready' || get().admins.length > 0) {
          set({ status: 'ready' })
          return
        }
        if (seedPromise) return seedPromise
        seedPromise = (async () => {
          const seedAdmins = [
            {
              id: 'adm-1',
              name: 'Amelia Laurent',
              email: 'admin@softelle.com',
              password: 'Admin@1234',
              role: 'super_admin',
              phone: '0550 00 00 01',
              createdAt: new Date('2025-01-12T09:00:00Z').toISOString(),
              lastLogin: null,
            },
            {
              id: 'adm-2',
              name: 'Khadija Benali',
              email: 'manager@softelle.com',
              password: 'Manager@1234',
              role: 'manager',
              phone: '0550 00 00 02',
              createdAt: new Date('2025-03-02T09:00:00Z').toISOString(),
              lastLogin: null,
            },
            {
              id: 'adm-3',
              name: 'Lina Meziane',
              email: 'support@softelle.com',
              password: 'Support@1234',
              role: 'support',
              phone: '0550 00 00 03',
              createdAt: new Date('2025-06-20T09:00:00Z').toISOString(),
              lastLogin: null,
            },
          ]
          const seeded = []
          for (const admin of seedAdmins) {
            const salt = generateSalt()
            const hash = await hashPassword(admin.password, salt)
            const { password: _password, ...rest } = admin
            seeded.push({ ...rest, salt, passwordHash: hash })
          }
          set({
            admins: seeded,
            status: 'ready',
            audit: [
              {
                id: 'aud-seed',
                adminId: 'system',
                adminName: 'System',
                action: 'system.boot',
                detail: 'Admin dashboard initialized',
                timestamp: new Date().toISOString(),
              },
            ],
          })
        })()
        return seedPromise
      },

      isLocked: (email) => {
        const normalized = (email || '').trim().toLowerCase()
        const entry = get().attempts[normalized]
        if (!entry) return false
        if (entry.count >= MAX_ATTEMPTS) {
          const lockedUntil = new Date(entry.firstAt).getTime() + LOCK_WINDOW
          if (Date.now() < lockedUntil) {
            return {
              locked: true,
              retryAt: lockedUntil,
              remainingMs: lockedUntil - Date.now(),
            }
          }
          return false
        }
        return false
      },

      recordAttempt: (email, success) => {
        const normalized = (email || '').trim().toLowerCase()
        const now = Date.now()
        const current = get().attempts[normalized] ?? { count: 0, firstAt: now }
        if (now - current.firstAt > ATTEMPT_WINDOW) {
          set((state) => ({
            attempts: { ...state.attempts, [normalized]: { count: success ? 0 : 1, firstAt: now } },
          }))
          return
        }
        set((state) => ({
          attempts: {
            ...state.attempts,
            [normalized]: { count: success ? 0 : current.count + 1, firstAt: current.firstAt },
          },
        }))
      },

      login: async ({ email, password }) => {
        const normalized = (email || '').trim().toLowerCase()
        const lock = get().isLocked(normalized)
        if (lock?.locked) {
          return {
            error: 'locked',
            remainingMs: lock.remainingMs,
          }
        }

        try {
          const data = await api.post('/auth/login', { email: normalized, password }, { auth: false })
          const user = data.user
          if (!user?.adminRole || !ROLES[user.adminRole]) {
            get().recordAttempt(normalized, false)
            return { error: 'invalid' }
          }
          get().recordAttempt(normalized, true)
          const token = data.token ?? generateToken()
          const session = {
            token,
            adminId: String(user.id),
            issuedAt: new Date().toISOString(),
            expiresAt: data.expiresAt ?? new Date(Date.now() + SESSION_TTL).toISOString(),
          }
          const lastLogin = new Date().toISOString()
          const admin = {
            id: String(user.id),
            name: user.name || `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email,
            email: user.email,
            role: user.adminRole,
            phone: user.phone ?? '',
            createdAt: user.createdAt ?? lastLogin,
            lastLogin,
          }
          set((state) => ({
            session,
            admins: [
              admin,
              ...state.admins.filter((item) => item.email !== admin.email),
            ],
            audit: [
              {
                id: `aud-${Date.now()}`,
                adminId: admin.id,
                adminName: admin.name,
                action: 'auth.login',
                detail: `Signed in as ${admin.role}`,
                timestamp: lastLogin,
              },
              ...state.audit,
            ].slice(0, 200),
          }))
          return { error: null, admin }
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            get().recordAttempt(normalized, false)
            return { error: 'invalid' }
          }
        }

        const admin = get().admins.find((item) => item.email === normalized)
        if (!admin) {
          get().recordAttempt(normalized, false)
          return { error: 'invalid' }
        }
        const valid = await verifyPassword(password, admin.salt, admin.passwordHash)
        if (!valid) {
          get().recordAttempt(normalized, false)
          return { error: 'invalid' }
        }
        get().recordAttempt(normalized, true)
        const token = generateToken()
        const session = {
          token,
          adminId: admin.id,
          issuedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + SESSION_TTL).toISOString(),
        }
        const lastLogin = new Date().toISOString()
        set((state) => ({
          session,
          admins: state.admins.map((item) =>
            item.id === admin.id ? { ...item, lastLogin } : item,
          ),
          audit: [
            {
              id: `aud-${Date.now()}`,
              adminId: admin.id,
              adminName: admin.name,
              action: 'auth.login',
              detail: `Signed in as ${admin.role}`,
              timestamp: lastLogin,
            },
            ...state.audit,
          ].slice(0, 200),
        }))
        return { error: null, admin }
      },

      logout: (reason = 'auth.logout') => {
        const state = get()
        const admin = state.admins.find((item) => item.id === state.session?.adminId)
        set((current) => ({
          session: null,
          audit: [
            {
              id: `aud-${Date.now()}`,
              adminId: admin?.id ?? 'system',
              adminName: admin?.name ?? 'System',
              action: reason,
              detail: 'Session ended',
              timestamp: new Date().toISOString(),
            },
            ...current.audit,
          ].slice(0, 200),
        }))
      },

      hasExpiredSession: () => {
        const session = get().session
        if (!session) return false
        return new Date(session.expiresAt).getTime() <= Date.now()
      },

      updateProfile: ({ name, phone }) => {
        const session = get().session
        if (!session) return
        set((state) => ({
          admins: state.admins.map((item) =>
            item.id === session.adminId ? { ...item, name, phone } : item,
          ),
        }))
      },

      changePassword: async ({ currentPassword, newPassword }) => {
        const session = get().session
        const admin = get().admins.find((item) => item.id === session?.adminId)
        if (!admin) return { error: 'noSession' }
        const valid = await verifyPassword(currentPassword, admin.salt, admin.passwordHash)
        if (!valid) return { error: 'invalidCurrent' }
        const salt = generateSalt()
        const passwordHash = await hashPassword(newPassword, salt)
        set((state) => ({
          admins: state.admins.map((item) =>
            item.id === admin.id ? { ...item, salt, passwordHash } : item,
          ),
          audit: [
            {
              id: `aud-${Date.now()}`,
              adminId: admin.id,
              adminName: admin.name,
              action: 'auth.password_changed',
              detail: 'Password updated',
              timestamp: new Date().toISOString(),
            },
            ...state.audit,
          ].slice(0, 200),
        }))
        return { error: null }
      },

      addAdmin: async ({ name, email, password, role, phone }) => {
        const normalized = email.trim().toLowerCase()
        if (get().admins.some((item) => item.email === normalized)) {
          return { error: 'exists' }
        }
        const salt = generateSalt()
        const passwordHash = await hashPassword(password, salt)
        const admin = {
          id: `adm-${Date.now().toString(36)}`,
          name,
          email: normalized,
          role,
          phone: phone ?? '',
          salt,
          passwordHash,
          createdAt: new Date().toISOString(),
          lastLogin: null,
        }
        set((state) => ({
          admins: [...state.admins, admin],
          audit: [
            {
              id: `aud-${Date.now()}`,
              adminId: state.session?.adminId ?? 'system',
              adminName: 'Admin',
              action: 'auth.admin_created',
              detail: `Created account ${normalized} (${role})`,
              timestamp: new Date().toISOString(),
            },
            ...state.audit,
          ].slice(0, 200),
        }))
        return { error: null, admin }
      },

      updateAdmin: ({ id, name, role, phone, active }) => {
        const session = get().session
        if (id === session?.adminId && active === false) return { error: 'selfDeactivate' }
        set((state) => ({
          admins: state.admins.map((item) =>
            item.id === id ? { ...item, name, role, phone, active } : item,
          ),
        }))
        return { error: null }
      },

      removeAdmin: (id) => {
        const session = get().session
        if (id === session?.adminId) return { error: 'selfRemove' }
        const target = get().admins.find((item) => item.id === id)
        set((state) => ({
          admins: state.admins.filter((item) => item.id !== id),
          audit: [
            {
              id: `aud-${Date.now()}`,
              adminId: session?.adminId ?? 'system',
              adminName: 'Admin',
              action: 'auth.admin_removed',
              detail: `Removed account ${target?.email ?? id}`,
              timestamp: new Date().toISOString(),
            },
            ...state.audit,
          ].slice(0, 200),
        }))
        return { error: null }
      },

      addAudit: (entry) => {
        const state = get()
        const admin = state.admins.find((item) => item.id === state.session?.adminId)
        set((current) => ({
          audit: [
            {
              id: `aud-${Date.now()}`,
              adminId: admin?.id ?? 'system',
              adminName: admin?.name ?? 'System',
              ...entry,
              timestamp: new Date().toISOString(),
            },
            ...current.audit,
          ].slice(0, 200),
        }))
      },
    }),
    {
      name: 'softelle-admin-auth',
      partialize: (state) => ({
        admins: state.admins,
        session: state.session,
        attempts: state.attempts,
        audit: state.audit,
        status: state.status,
      }),
    },
  ),
)

export const selectCurrentAdmin = (state) =>
  state.admins.find((item) => item.id === state.session?.adminId) ?? null

export const hasPermission = (admin, permission) => {
  if (!admin) return false
  return ROLES[admin.role]?.permissions?.includes(permission) ?? false
}
