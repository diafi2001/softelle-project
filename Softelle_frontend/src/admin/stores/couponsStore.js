import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, apiErrorMessage } from '../lib/api'

function toCoupon(coupon) {
  return {
    id: String(coupon.id),
    code: coupon.code ?? '',
    type: coupon.type ?? 'percent',
    value: Number(coupon.value ?? 0),
    minSpend: Number(coupon.minSpend ?? 0),
    maxDiscount: coupon.maxDiscount == null ? null : Number(coupon.maxDiscount),
    usageLimit: coupon.usageLimit == null ? null : Number(coupon.usageLimit),
    usedCount: Number(coupon.usedCount ?? 0),
    expiresAt: coupon.expiresAt ?? null,
    active: coupon.active ?? true,
    createdAt: coupon.createdAt ?? new Date().toISOString(),
  }
}

function toRequest(coupon) {
  return {
    code: coupon.code,
    type: coupon.type,
    value: Number(coupon.value),
    minSpend: Number(coupon.minSpend) || 0,
    maxDiscount: coupon.maxDiscount === '' || coupon.maxDiscount == null ? null : Number(coupon.maxDiscount),
    usageLimit: coupon.usageLimit === '' || coupon.usageLimit == null ? null : Number(coupon.usageLimit),
    expiresAt: coupon.expiresAt ?? null,
    active: coupon.active,
  }
}

export const useCouponsStore = create(
  persist(
    (set, get) => ({
      coupons: [],
      loading: false,
      error: null,

      fetchCoupons: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/coupons')
          set({ coupons: (data ?? []).map(toCoupon), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      addCoupon: async (coupon) => {
        try {
          const data = await api.post('/coupons', toRequest(coupon))
          const record = toCoupon(data)
          set((state) => ({ coupons: [record, ...state.coupons] }))
          return { ok: true, record }
        } catch (error) {
          return { ok: false, error: apiErrorMessage(error) }
        }
      },

      updateCoupon: async (id, patch) => {
        try {
          const data = await api.put(`/coupons/${id}`, toRequest(patch))
          set((state) => ({
            coupons: state.coupons.map((coupon) =>
              coupon.id === String(id) ? toCoupon(data) : coupon,
            ),
          }))
          return { ok: true }
        } catch (error) {
          return { ok: false, error: apiErrorMessage(error) }
        }
      },

      toggleActive: async (id) => {
        const coupon = get().coupons.find((item) => item.id === String(id))
        if (!coupon) return { ok: false }
        try {
          await api.put(`/coupons/${id}`, toRequest({ ...coupon, active: !coupon.active }))
          set((state) => ({
            coupons: state.coupons.map((item) =>
              item.id === String(id) ? { ...item, active: !item.active } : item,
            ),
          }))
          return { ok: true }
        } catch (error) {
          return { ok: false, error: apiErrorMessage(error) }
        }
      },

      removeCoupon: async (id) => {
        try {
          await api.del(`/coupons/${id}`)
          set((state) => ({
            coupons: state.coupons.filter((coupon) => coupon.id !== String(id)),
          }))
          return { ok: true }
        } catch (error) {
          return { ok: false, error: apiErrorMessage(error) }
        }
      },
    }),
    { name: 'softelle-admin-coupons', version: 2 },
  ),
)
