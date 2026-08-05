import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, apiErrorMessage } from '../lib/api'

function toCustomer(customer) {
  return {
    id: String(customer.id),
    name: customer.name ?? customer.email ?? '',
    email: customer.email ?? '',
    phone: customer.phone ?? '',
    status: customer.status ?? 'inactive',
    address: customer.address ?? '',
    commune: customer.commune ?? '',
    wilaya: customer.wilaya ?? '',
    orderCount: Number(customer.orderCount ?? 0),
    totalSpent: Number(customer.totalSpent ?? 0),
    lastLogin: customer.lastLogin ?? null,
    createdAt: customer.createdAt ?? new Date().toISOString(),
    notes: '',
    wishlist: [],
  }
}

export const useCustomersStore = create(
  persist(
    (set) => ({
      customers: [],
      loading: false,
      error: null,

      fetchCustomers: async () => {
        set({ loading: true, error: null })
        try {
          const data = await api.get('/clients')
          set({ customers: (data ?? []).map(toCustomer), loading: false })
        } catch (error) {
          set({ error: apiErrorMessage(error), loading: false })
        }
      },

      updateCustomer: (id, patch) =>
        set((state) => ({
          customers: state.customers.map((customer) =>
            customer.id === String(id) ? { ...customer, ...patch } : customer,
          ),
        })),

      toggleStatus: (id) =>
        set((state) => ({
          customers: state.customers.map((customer) =>
            customer.id === String(id)
              ? {
                  ...customer,
                  status: customer.status === 'active' ? 'inactive' : 'active',
                }
              : customer,
          ),
        })),

      removeCustomer: (id) =>
        set((state) => ({
          customers: state.customers.filter((customer) => customer.id !== String(id)),
        })),
    }),
    { name: 'softelle-admin-customers', version: 2 },
  ),
)

export const selectCustomer = (state, id) =>
  state.customers.find((customer) => customer.id === String(id)) ?? null
