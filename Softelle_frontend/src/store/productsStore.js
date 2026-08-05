import { create } from 'zustand'
import { PRODUCTS, SIZES } from '../data/products'

function toUiProduct(api) {
  const basePrice = Number(api.price) || 0
  const salePrice =
    api.discountPrice != null && Number(api.discountPrice) > 0
      ? Number(api.discountPrice)
      : null
  return {
    id: api.id,
    name: api.name,
    sku: api.sku,
    description: api.description,
    badge: api.badge || null,
    category: api.category,
    brand: api.brand,
    price: salePrice ?? basePrice,
    oldPrice: salePrice != null ? basePrice : null,
    image: api.image,
    gallery: Array.isArray(api.gallery) ? api.gallery : [],
    colors: Array.isArray(api.colors)
      ? api.colors.map((c) => c.hex).filter(Boolean)
      : [],
    colorNames: Object.fromEntries(
      (Array.isArray(api.colors) ? api.colors : [])
        .filter((c) => c.hex)
        .map((c) => [c.hex, c.name]),
    ),
    sizes: Array.isArray(api.sizes) && api.sizes.length ? api.sizes : SIZES,
    stock: api.stock ?? 0,
    status: api.status,
    fromApi: true,
  }
}

export const useProductsStore = create((set, get) => ({
  products: [],
  loading: false,
  loaded: false,
  error: null,

  fetchProducts: async () => {
    if (get().loading || get().loaded) return
    set({ loading: true, error: null })
    try {
      const response = await fetch('/api/products')
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      const list = Array.isArray(data) ? data : []
      const active = list
        .filter((product) => product.status === 'active')
        .map(toUiProduct)
      set({
        products: active.length ? active : PRODUCTS,
        loading: false,
        loaded: true,
        error: null,
      })
    } catch (error) {
      set({ products: PRODUCTS, loading: false, loaded: true, error })
    }
  },
}))

export const selectProductById = (id) => (state) =>
  state.products.find((product) => String(product.id) === String(id)) ?? null
