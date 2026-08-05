import { create } from 'zustand'

let toastTimer = null

export const useToastStore = create((set) => ({
  message: null,

  show: (message) => {
    set({ message })
    if (toastTimer) window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => set({ message: null }), 2200)
  },

  hide: () => set({ message: null }),
}))
