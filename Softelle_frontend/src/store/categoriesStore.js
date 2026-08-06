import { create } from 'zustand'
import { CATEGORIES as FALLBACK } from '../data/products'

const DEFAULT_IMAGE = FALLBACK[0]?.image ?? ''
const IMAGE_BY_NAME = Object.fromEntries(
  FALLBACK.map((category) => [
    category.name.toLowerCase(),
    { image: category.image, description: category.description },
  ]),
)

function toUiFallback(category) {
  return {
    id: category.id,
    slug: category.id,
    name: category.name,
    productCount: 0,
    image: category.image,
    description: category.description,
    href: category.href,
  }
}

function toUi(category) {
  const name = category.name ?? 'Category'
  const slug = name.toLowerCase()
  const fallback = IMAGE_BY_NAME[slug] ?? {}
  return {
    id: String(category.id),
    slug,
    name,
    productCount: Number(category.productCount ?? 0),
    image: category.image?.trim() || fallback.image || DEFAULT_IMAGE,
    description: category.description?.trim() || fallback.description || '',
    href: `/shop?category=${encodeURIComponent(slug)}`,
    isActive: category.isActive ?? true,
  }
}

export const useCategoriesStore = create((set, get) => ({
  categories: [],
  loading: false,
  loaded: false,

  fetchCategories: async () => {
    if (get().loading || get().loaded) return
    set({ loading: true })
    try {
      const response = await fetch('/api/categories')
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      const list = Array.isArray(data) ? data.map(toUi).filter((c) => c.isActive) : null
      set({
        categories: list === null ? FALLBACK.map(toUiFallback) : list,
        loading: false,
        loaded: true,
      })
    } catch {
      set({
        categories: FALLBACK.map(toUiFallback),
        loading: false,
        loaded: true,
      })
    }
  },
}))
