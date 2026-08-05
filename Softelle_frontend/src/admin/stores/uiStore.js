import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAdminUiStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      sidebarCollapsed: false,

      setTheme: (theme) => {
        set({ theme })
        document.documentElement.classList.toggle('dark', theme === 'dark')
      },

      toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),

      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    { name: 'softelle-admin-ui' },
  ),
)
