import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { seedData } from '../data/storeData'
import { api, apiErrorMessage } from '../lib/api'

const DEFAULT_SETTINGS = seedData.settings
const SECTIONS = [
  'store',
  'shipping',
  'payments',
  'taxes',
  'notifications',
  'emailTemplates',
  'smsTemplates',
]

export const useSettingsStore = create(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      loading: false,
      error: null,

      fetchSettings: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/settings')
          const merged = {}
          for (const section of SECTIONS) {
            const remote = data?.[section]
            merged[section] =
              remote && typeof remote === 'object' && Object.keys(remote).length > 0
                ? { ...DEFAULT_SETTINGS[section], ...remote }
                : DEFAULT_SETTINGS[section]
          }
          set({ settings: merged, loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      persistSection: async (key, section) => {
        try {
          await api.put(`/settings/${key}`, section)
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      updateStore: (patch) => {
        set((state) => ({
          settings: { ...state.settings, store: { ...state.settings.store, ...patch } },
        }))
        get().persistSection('store', get().settings.store)
      },

      updateShipping: (patch) => {
        set((state) => ({
          settings: { ...state.settings, shipping: { ...state.settings.shipping, ...patch } },
        }))
        get().persistSection('shipping', get().settings.shipping)
      },

      updateWilaya: (code, patch) => {
        set((state) => ({
          settings: {
            ...state.settings,
            shipping: {
              ...state.settings.shipping,
              wilayas: state.settings.shipping.wilayas.map((wilaya) =>
                wilaya.code === code ? { ...wilaya, ...patch } : wilaya,
              ),
            },
          },
        }))
        get().persistSection('shipping', get().settings.shipping)
      },

      updatePayments: (patch) => {
        set((state) => ({
          settings: { ...state.settings, payments: { ...state.settings.payments, ...patch } },
        }))
        get().persistSection('payments', get().settings.payments)
      },

      updateTaxes: (patch) => {
        set((state) => ({
          settings: { ...state.settings, taxes: { ...state.settings.taxes, ...patch } },
        }))
        get().persistSection('taxes', get().settings.taxes)
      },

      updateNotifications: (patch) => {
        set((state) => ({
          settings: {
            ...state.settings,
            notifications: { ...state.settings.notifications, ...patch },
          },
        }))
        get().persistSection('notifications', get().settings.notifications)
      },

      updateEmailTemplates: (key, patch) => {
        set((state) => ({
          settings: {
            ...state.settings,
            emailTemplates: {
              ...state.settings.emailTemplates,
              [key]: { ...state.settings.emailTemplates[key], ...patch },
            },
          },
        }))
        get().persistSection('emailTemplates', get().settings.emailTemplates)
      },

      updateSmsTemplates: (key, patch) => {
        set((state) => ({
          settings: {
            ...state.settings,
            smsTemplates: {
              ...state.settings.smsTemplates,
              [key]: { ...state.settings.smsTemplates[key], ...patch },
            },
          },
        }))
        get().persistSection('smsTemplates', get().settings.smsTemplates)
      },
    }),
    {
      name: 'softelle-admin-settings',
      version: 2,
      migrate: (persisted) => {
        if (persisted?.settings?.shipping?.wilayas) return persisted
        return {
          ...persisted,
          settings: {
            ...persisted?.settings,
            shipping: {
              ...persisted?.settings?.shipping,
              wilayas: DEFAULT_SETTINGS.shipping.wilayas,
            },
          },
        }
      },
    },
  ),
)
