import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, apiErrorMessage } from '../lib/api'

function toNotification(notification) {
  return {
    id: String(notification.id),
    type: notification.type ?? 'system',
    title: notification.title ?? '',
    message: notification.message ?? '',
    read: Boolean(notification.read),
    createdAt: notification.createdAt ?? new Date().toISOString(),
  }
}

export const useNotificationsStore = create(
  persist(
    (set, get) => ({
      notifications: [],
      loading: false,
      error: null,

      fetchNotifications: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/notifications?limit=200')
          set({ notifications: (data ?? []).map(toNotification), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      push: (notification) =>
        set((state) => ({
          notifications: [
            {
              id: `n-${Date.now().toString(36)}`,
              read: false,
              createdAt: new Date().toISOString(),
              ...notification,
            },
            ...state.notifications,
          ],
        })),

      markRead: async (id) => {
        try {
          await api.put(`/notifications/${id}/read`)
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === String(id) ? { ...notification, read: true } : notification,
          ),
        }))
      },

      markAllRead: async () => {
        try {
          await api.put('/notifications/read-all')
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
        set((state) => ({
          notifications: state.notifications.map((notification) => ({
            ...notification,
            read: true,
          })),
        }))
      },

      remove: async (id) => {
        try {
          await api.del(`/notifications/${id}`)
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
        set((state) => ({
          notifications: state.notifications.filter(
            (notification) => notification.id !== String(id),
          ),
        }))
      },

      clearAll: () => set({ notifications: [] }),

      unreadCount: () => get().notifications.filter((notification) => !notification.read).length,
    }),
    { name: 'softelle-admin-notifications', version: 2 },
  ),
)
