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

function toProduct(product) {
  const price = Number(product.price ?? 0)
  return {
    id: String(product.id),
    name: product.name ?? '',
    sku: product.sku ?? '',
    description: product.description ?? '',
    category: product.category ?? '',
    brand: product.brand ?? '',
    price,
    discountPrice: product.discountPrice != null ? Number(product.discountPrice) : null,
    stock: Number(product.stock ?? 0),
    reserved: 0,
    status: product.status ?? 'draft',
    image: product.image ?? '',
    gallery: product.gallery ?? [],
    colors: product.colors ?? [],
    sizes: product.sizes ?? [],
    slug: slugify(product.name ?? ''),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function toRequest(product) {
  return {
    name: product.name,
    sku: product.sku ?? '',
    description: product.description ?? '',
    category: product.category ?? '',
    brand: product.brand ?? '',
    price: Number(product.price),
    discountPrice:
      product.discountPrice === '' || product.discountPrice == null
        ? null
        : Number(product.discountPrice),
    stock: Number(product.stock) || 0,
    status: product.status ?? 'draft',
    image: product.image ?? '',
    gallery: product.gallery ?? [],
    colors: product.colors ?? [],
    sizes: product.sizes ?? [],
  }
}

export const useProductsStore = create(
  persist(
    (set, get) => ({
      products: [],
      loading: false,
      error: null,

      fetchProducts: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/products')
          set({ products: (data ?? []).map(toProduct), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      addProduct: async (product) => {
        try {
          const data = await api.post('/products', toRequest(product))
          const record = toProduct(data)
          set((state) => ({ products: [record, ...state.products] }))
          return record
        } catch (error) {
          set({ error: apiErrorMessage(error) })
          return null
        }
      },

      updateProduct: async (id, patch) => {
        try {
          const current = get().products.find((product) => product.id === String(id))
          if (!current) return
          const data = await api.put(`/products/${id}`, toRequest({ ...current, ...patch }))
          const record = toProduct(data)
          set((state) => ({
            products: state.products.map((product) =>
              product.id === String(id) ? record : product,
            ),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      duplicateProduct: async (id) => {
        const source = get().products.find((product) => product.id === String(id))
        if (!source) return null
        try {
          const data = await api.post('/products', {
            ...toRequest(source),
            name: `${source.name} (Copy)`,
            sku: `${source.sku}-C`,
            stock: 0,
            status: 'draft',
          })
          const record = toProduct(data)
          set((state) => ({ products: [record, ...state.products] }))
          return record
        } catch (error) {
          set({ error: apiErrorMessage(error) })
          return null
        }
      },

      removeProduct: async (id) => {
        try {
          await api.del(`/products/${id}`)
          set((state) => ({
            products: state.products.filter((product) => product.id !== String(id)),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      updateStock: (id, stock) =>
        set((state) => ({
          products: state.products.map((product) =>
            product.id === String(id)
              ? { ...product, stock: Math.max(0, Number(stock) || 0), updatedAt: new Date().toISOString() }
              : product,
          ),
        })),
    }),
    { name: 'softelle-admin-products', version: 2 },
  ),
)

export const selectProduct = (state, id) =>
  state.products.find((product) => product.id === String(id)) ?? null
