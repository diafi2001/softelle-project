import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useLandingStore = create(
  persist(
    (set, get) => ({
      enabledIds: [],
      isEnabled: (id) => get().enabledIds.includes(String(id)),
      generate: (id) =>
        set((state) =>
          state.enabledIds.includes(String(id))
            ? state
            : { enabledIds: [...state.enabledIds, String(id)] },
        ),
      remove: (id) =>
        set((state) => ({
          enabledIds: state.enabledIds.filter((x) => x !== String(id)),
        })),
    }),
    { name: 'softelle-landing-enabled' },
  ),
)
