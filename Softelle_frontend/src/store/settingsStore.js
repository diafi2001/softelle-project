import { create } from 'zustand'

export const usePublicSettingsStore = create((set) => ({
  settings: null,
  loading: false,
  error: null,

  fetchSettings: async () => {
    set({ loading: true, error: null })
    try {
      const response = await fetch('/api/settings/public')
      if (!response.ok) {
        throw new Error(`API ${response.status} ${response.statusText}`)
      }
      const data = await response.json()
      if (!data?.store || !data?.shipping) {
        throw new Error('Incomplete settings payload')
      }
      set({ settings: data, loading: false, error: null })
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load settings',
      })
    }
  },
}))

export const selectPublicSettings = (state) => state.settings
export const selectSettingsError = (state) => state.error
export const selectSettingsLoading = (state) => state.loading
