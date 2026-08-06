import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, apiErrorMessage } from '../lib/api'

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function toCategory(category) {
  return {
    id: String(category.id),
    name: category.name ?? '',
    slug: slugify(category.name ?? ''),
    description: category.description ?? '',
    image: category.image ?? '',
    active: category.isActive ?? true,
    productCount: Number(category.productCount ?? 0),
    createdAt: new Date().toISOString(),
  }
}

export const useCategoriesStore = create(
  persist(
    (set, get) => ({
      categories: [],
      loading: false,
      error: null,

      fetchCategories: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/categories')
          set({ categories: (data ?? []).map(toCategory), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      addCategory: async (category) => {
        try {
          const data = await api.post('/categories', {
            name: category.name,
            description: category.description,
            image: category.image,
            isActive: category.active,
          })
          const record = { ...toCategory(data), ...category }
          set((state) => ({ categories: [record, ...state.categories] }))
          return record
        } catch (error) {
          set({ error: apiErrorMessage(error) })
          return null
        }
      },

      updateCategory: async (id, patch) => {
        const current = get().categories.find((category) => category.id === String(id))
        if (!current) return
        try {
          const data = await api.put(`/categories/${id}`, {
            name: patch.name || current.name,
            description: patch.description ?? current.description,
            image: patch.image ?? current.image,
            isActive: patch.active ?? current.active,
          })
          set((state) => ({
            categories: state.categories.map((category) =>
              category.id === String(id)
                ? { ...toCategory(data), ...current, ...patch }
                : category,
            ),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      toggleActive: async (id) => {
        const current = get().categories.find((category) => category.id === String(id))
        if (!current) return
        const active = !current.active
        try {
          const data = await api.put(`/categories/${id}`, {
            name: current.name,
            description: current.description,
            image: current.image,
            isActive: active,
          })
          set((state) => ({
            categories: state.categories.map((category) =>
              category.id === String(id) ? { ...toCategory(data), ...current, active } : category,
            ),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      removeCategory: async (id) => {
        try {
          await api.del(`/categories/${id}`)
          set((state) => ({
            categories: state.categories.filter((category) => category.id !== String(id)),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },
    }),
    { name: 'softelle-admin-categories', version: 2 },
  ),
)

export const selectCategory = (state, id) =>
  state.categories.find((category) => category.id === String(id)) ?? null
