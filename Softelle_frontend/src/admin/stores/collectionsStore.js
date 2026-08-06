import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, apiErrorMessage } from '../lib/api'

function toCollection(collection) {
  return {
    id: String(collection.id),
    name: collection.name ?? '',
    tagline: collection.tagline ?? '',
    image: collection.image ?? '',
    href: collection.href ?? '/shop',
    isActive: collection.isActive ?? true,
    sortOrder: Number(collection.sortOrder ?? 0),
    createdAt: new Date().toISOString(),
  }
}

export const useCollectionsStore = create(
  persist(
    (set, get) => ({
      collections: [],
      loading: false,
      error: null,

      fetchCollections: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/collections')
          set({ collections: (data ?? []).map(toCollection), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      addCollection: async (collection) => {
        try {
          const data = await api.post('/collections', {
            name: collection.name,
            tagline: collection.tagline,
            image: collection.image,
            href: collection.href,
            isActive: collection.isActive,
            sortOrder: collection.sortOrder,
          })
          const record = { ...toCollection(data), ...collection }
          set((state) => ({ collections: [record, ...state.collections] }))
          return record
        } catch (error) {
          set({ error: apiErrorMessage(error) })
          return null
        }
      },

      updateCollection: async (id, patch) => {
        const current = get().collections.find((c) => c.id === String(id))
        if (!current) return
        try {
          const data = await api.put(`/collections/${id}`, {
            name: patch.name || current.name,
            tagline: patch.tagline ?? current.tagline,
            image: patch.image ?? current.image,
            href: patch.href ?? current.href,
            isActive: patch.isActive ?? current.isActive,
            sortOrder: patch.sortOrder ?? current.sortOrder,
          })
          set((state) => ({
            collections: state.collections.map((c) =>
              c.id === String(id) ? { ...toCollection(data), ...current, ...patch } : c,
            ),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      toggleActive: async (id) => {
        const current = get().collections.find((c) => c.id === String(id))
        if (!current) return
        try {
          await api.put(`/collections/${id}`, {
            name: current.name,
            tagline: current.tagline,
            image: current.image,
            href: current.href,
            isActive: !current.isActive,
            sortOrder: current.sortOrder,
          })
          set((state) => ({
            collections: state.collections.map((c) =>
              c.id === String(id) ? { ...current, isActive: !current.isActive } : c,
            ),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      removeCollection: async (id) => {
        try {
          await api.del(`/collections/${id}`)
          set((state) => ({
            collections: state.collections.filter((c) => c.id !== String(id)),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },
    }),
    { name: 'softelle-admin-collections', version: 1 },
  ),
)

export const selectCollection = (state, id) =>
  state.collections.find((c) => c.id === String(id)) ?? null
