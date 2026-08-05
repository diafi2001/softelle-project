import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useWishlistStore = create(
  persist(
    (set) => ({
      ids: [],

      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id)
            ? state.ids.filter((item) => item !== id)
            : [...state.ids, id],
        })),

      remove: (id) =>
        set((state) => ({
          ids: state.ids.filter((item) => item !== id),
        })),

      has: (id) => {
        const { ids } = useWishlistStore.getState()
        return ids.includes(id)
      },
    }),
    { name: 'softelle-wishlist' },
  ),
)

export const selectWishlistCount = (state) => state.ids.length
