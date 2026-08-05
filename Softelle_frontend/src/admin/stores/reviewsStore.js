import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, apiErrorMessage } from '../lib/api'

function toReview(review) {
  return {
    id: String(review.id),
    productId: String(review.productId),
    productName: review.productName ?? '',
    clientId: String(review.clientId),
    customerName: review.customerName ?? '',
    rating: Number(review.rating ?? 0),
    title: review.title ?? '',
    text: review.text ?? '',
    status: review.status ?? 'pending',
    verified: Boolean(review.verified),
    date: review.createdAt ?? new Date().toISOString(),
  }
}

export const useReviewsStore = create(
  persist(
    (set) => ({
      reviews: [],
      loading: false,
      error: null,

      fetchReviews: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/reviews')
          set({ reviews: (data ?? []).map(toReview), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      setStatus: async (id, status) => {
        try {
          const data = await api.put(`/reviews/${id}/status`, { status })
          set((state) => ({
            reviews: state.reviews.map((review) =>
              review.id === String(id) ? toReview(data) : review,
            ),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      removeReview: async (id) => {
        try {
          await api.del(`/reviews/${id}`)
          set((state) => ({
            reviews: state.reviews.filter((review) => review.id !== String(id)),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },

      addReview: (review) =>
        set((state) => ({ reviews: [review, ...state.reviews] })),
    }),
    { name: 'softelle-admin-reviews', version: 2 },
  ),
)
