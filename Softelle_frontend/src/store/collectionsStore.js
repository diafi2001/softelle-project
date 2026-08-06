import { create } from 'zustand'
import { COLLECTIONS as FALLBACK } from '../data/products'

const DEFAULT_IMAGE = FALLBACK[0]?.image ?? ''

function toUiFallback(collection) {
  return {
    id: collection.id,
    name: collection.title,
    tagline: collection.tagline,
    image: collection.image,
    href: collection.href,
    isActive: true,
  }
}

function toUi(collection) {
  return {
    id: String(collection.id),
    name: collection.name ?? '',
    tagline: collection.tagline ?? '',
    image: collection.image?.trim() || DEFAULT_IMAGE,
    href: collection.href || '/shop',
    isActive: Boolean(collection.isActive),
  }
}

export const useCollectionsStore = create((set, get) => ({
  collections: [],
  loading: false,
  loaded: false,

  fetchCollections: async () => {
    if (get().loading || get().loaded) return
    set({ loading: true })
    try {
      const response = await fetch('/api/collections')
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      const list = Array.isArray(data) ? data.map(toUi).filter((c) => c.isActive) : null
      set({
        collections: list === null ? FALLBACK.map(toUiFallback) : list,
        loading: false,
        loaded: true,
      })
    } catch {
      set({
        collections: FALLBACK.map(toUiFallback),
        loading: false,
        loaded: true,
      })
    }
  },
}))
