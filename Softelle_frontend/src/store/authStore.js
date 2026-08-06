import { create } from 'zustand'
import { persist } from 'zustand/middleware'

async function parseError(response) {
  try {
    const data = await response.json()
    return data?.message ?? null
  } catch {
    return null
  }
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      initializing: false,

      initialize: async () => {
        const { token } = get()
        if (!token) return
        if (get().initializing) return
        set({ initializing: true })
        try {
          const response = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
          })
          if (!response.ok) {
            set({ token: null, user: null })
            return
          }
          set({ user: await response.json() })
        } catch {
          set({ token: null, user: null })
        } finally {
          set({ initializing: false })
        }
      },

      register: async ({ firstName, lastName, email, password, phone = '' }) => {
        try {
          const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstName,
              lastName,
              email,
              password,
              phone: phone || undefined,
            }),
          })
          if (response.status === 409) return { error: 'emailTaken' }
          if (!response.ok) return { error: 'network' }
          const data = await response.json()
          set({ token: data.token, user: data.user })
          return { error: null }
        } catch {
          return { error: 'network' }
        }
      },

      login: async ({ email, password }) => {
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          })
          if (response.status === 401) return { error: 'credentialsInvalid' }
          if (!response.ok) return { error: 'network' }
          const data = await response.json()
          set({ token: data.token, user: data.user })
          return { error: null }
        } catch {
          return { error: 'network' }
        }
      },

      logout: () => set({ token: null, user: null }),

      refreshUser: async () => {
        const { token } = get()
        if (!token) return
        try {
          const response = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
          })
          if (response.ok) set({ user: await response.json() })
        } catch {
          set({ token: null, user: null })
        }
      },

      updateProfile: async ({ firstName, lastName, phone }) => {
        const { token } = get()
        if (!token) return { error: 'network' }
        try {
          const response = await fetch('/api/auth/me', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ firstName, lastName, phone: phone || undefined }),
          })
          if (!response.ok) return { error: 'network' }
          set({ user: await response.json() })
          return { error: null }
        } catch {
          return { error: 'network' }
        }
      },
    }),
    {
      name: 'softelle-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
)

export const selectCurrentUser = (state) => state.user
