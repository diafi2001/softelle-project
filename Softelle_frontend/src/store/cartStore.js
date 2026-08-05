import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PROMOS } from '../constants/checkout'

export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      promo: null,
      coupon: null,

      addItem: (product, { size, color, quantity = 1 }) =>
        set((state) => {
          const existing = state.items.find(
            (item) =>
              item.id === product.id &&
              item.size === size &&
              item.color === color,
          )
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.key === existing.key
                  ? {
                      ...item,
                      quantity: Math.min(10, item.quantity + quantity),
                    }
                  : item,
              ),
            }
          }
          const key = `${product.id}-${size}-${color}`
          return {
            items: [
              ...state.items,
              {
                key,
                id: product.id,
                name: product.name,
                category: product.category,
                price: product.price,
                oldPrice: product.oldPrice,
                image: product.image,
                size,
                color,
                quantity,
              },
            ],
          }
        }),

      updateQuantity: (key, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.key !== key)
              : state.items.map((item) =>
                  item.key === key ? { ...item, quantity } : item,
                ),
        })),

      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        })),

      clearCart: () => set({ items: [], promo: null, coupon: null }),

      setCoupon: (coupon) => set({ coupon }),

      removeCoupon: () => set({ coupon: null }),

      applyPromo: (code) => {
        const clean = code.trim().toUpperCase()
        const rate = PROMOS[clean]
        if (!rate) return false
        set({ promo: rate })
        return true
      },

      removePromo: () => set({ promo: null }),
    }),
    { name: 'softelle-cart' },
  ),
)

export const selectItemCount = (state) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0)

export const selectSubtotal = (state) =>
  state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

