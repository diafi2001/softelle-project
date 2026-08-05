import { create } from 'zustand'

let counter = 0

export const useAdminToastStore = create((set, get) => ({
  toasts: [],

  push: (message, type = 'success') => {
    const id = ++counter
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }))
    window.setTimeout(() => {
      get().dismiss(id)
    }, 3800)
  },

  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))
