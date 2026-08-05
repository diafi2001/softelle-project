import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, apiErrorMessage } from '../lib/api'
import { ORDER_FLOW } from '../constants/statuses'

const isTrackingStep = (status) => ORDER_FLOW.indexOf(status) >= 3

function toOrder(order) {
  const timeline = (order.timeline ?? []).map((entry) => ({
    status: entry.status ?? 'pending',
    date: entry.createdAt ?? new Date().toISOString(),
    by: '',
    note: '',
  }))
  const createdAt = order.createdAt ?? new Date().toISOString()
  return {
    id: String(order.id),
    orderNumber: order.orderNumber ?? String(order.id),
    customerId: String(order.clientId),
    customerName: order.clientName ?? '',
    customerPhone: order.clientPhone ?? '',
    phone: order.phone ?? '',
    address: order.address ?? '',
    wilaya: order.wilaya ?? '',
    commune: order.commune ?? '',
    status: order.status ?? 'pending',
    paymentMethod: order.paymentMethod ?? 'cod',
    source: order.source ?? '',
    notes: order.notes ?? '',
    date: createdAt,
    createdAt,
    updatedAt: order.updatedAt ?? createdAt,
    subtotal: Number(order.subtotal ?? 0),
    discount: Number(order.discount ?? 0),
    deliveryFee: Number(order.deliveryFee ?? 0),
    total: Number(order.total ?? 0),
    quantity: Number(order.quantity ?? 0),
    items: (order.items ?? []).map((item) => ({
      productId: String(item.productId),
      name: item.name ?? '',
      image: item.image ?? '',
      color: item.color ?? '',
      size: item.size ?? '',
      quantity: Number(item.quantity ?? 0),
      price: Number(item.price ?? 0),
    })),
    timeline,
    tracking: timeline.filter((entry) => isTrackingStep(entry.status)),
  }
}

export const useOrdersStore = create(
  persist(
    (set) => ({
      orders: [],
      loading: false,
      error: null,

      fetchOrders: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/orders')
          set({ orders: (data ?? []).map(toOrder), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      addOrder: (order) =>
        set((state) => ({
          orders: [
            { ...order, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
            ...state.orders,
          ],
        })),

      updateOrder: (id, patch) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === String(id)
              ? { ...order, ...patch, updatedAt: new Date().toISOString() }
              : order,
          ),
        })),

      updateStatus: async (id, status, { by: _by = 'System', note: _note = '' } = {}) => {
        try {
          const data = await api.put(`/orders/${id}/status`, { status })
          set((state) => ({
            orders: state.orders.map((order) =>
              order.id === String(id) ? toOrder(data) : order,
            ),
          }))
          return data
        } catch (error) {
          set({ error: apiErrorMessage(error) })
          return null
        }
      },

      addTimelineNote: (id, note) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === String(id)
              ? {
                  ...order,
                  updatedAt: new Date().toISOString(),
                  timeline: [
                    ...order.timeline,
                    {
                      status: order.status,
                      date: new Date().toISOString(),
                      by: 'Admin',
                      note,
                    },
                  ],
                }
              : order,
          ),
        })),

      setNotes: (id, notes) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === String(id) ? { ...order, notes } : order,
          ),
        })),

      removeOrder: async (id) => {
        try {
          await api.del(`/orders/${id}`)
          set((state) => ({
            orders: state.orders.filter((order) => order.id !== String(id)),
          }))
        } catch (error) {
          set({ error: apiErrorMessage(error) })
        }
      },
    }),
    { name: 'softelle-admin-orders', version: 2 },
  ),
)

export const selectOrder = (state, id) =>
  state.orders.find((order) => order.id === String(id)) ?? null
