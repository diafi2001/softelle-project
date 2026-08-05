import { create } from 'zustand'
import { persist } from 'zustand/middleware'

function hashPassword(password) {
  let hash = 5381
  for (let i = 0; i < password.length; i++) {
    hash = (hash * 33) ^ password.charCodeAt(i)
  }
  return `h${(hash >>> 0).toString(36)}`
}

let idCounter = 1
function generateId() {
  return `${Date.now().toString(36)}${(idCounter++).toString(36)}`
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      users: [],
      currentUserId: null,

      register: ({ firstName, lastName, email, password, phone = '' }) => {
        const normalizedEmail = email.trim().toLowerCase()
        if (get().users.some((user) => user.email === normalizedEmail)) {
          return { error: 'emailTaken' }
        }
        const user = {
          id: generateId(),
          firstName,
          lastName,
          email: normalizedEmail,
          password: hashPassword(password),
          phone,
          orders: [],
          createdAt: new Date().toISOString(),
        }
        set({ users: [...get().users, user], currentUserId: user.id })
        return { error: null }
      },

      login: ({ email, password }) => {
        const normalizedEmail = email.trim().toLowerCase()
        const user = get().users.find((u) => u.email === normalizedEmail)
        if (!user || user.password !== hashPassword(password)) {
          return { error: 'invalidCredentials' }
        }
        set({ currentUserId: user.id })
        return { error: null }
      },

      logout: () => set({ currentUserId: null }),

      updateProfile: ({ firstName, lastName, phone }) =>
        set((state) => ({
          users: state.users.map((user) =>
            user.id === state.currentUserId
              ? { ...user, firstName, lastName, phone }
              : user,
          ),
        })),

      addOrder: (order) =>
        set((state) => ({
          users: state.users.map((user) =>
            user.id === state.currentUserId
              ? { ...user, orders: [order, ...user.orders] }
              : user,
          ),
        })),
    }),
    { name: 'softelle-auth' },
  ),
)

export const selectCurrentUser = (state) =>
  state.users.find((user) => user.id === state.currentUserId) ?? null
