import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Mail, MapPin, Pencil, Phone } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useCustomersStore, selectCustomer } from '../stores/customersStore'
import { useOrdersStore } from '../stores/ordersStore'
import { useProductsStore } from '../stores/productsStore'
import { useAdminToastStore } from '../stores/toastStore'
import { CUSTOMER_STATUSES } from '../constants/statuses'
import { currency, formatDate, initials } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'

function CustomerDetailPage() {
  const { id } = useParams()
  const { t, language } = useAdminTranslation()
  const navigate = useNavigate()
  const customer = useCustomersStore((state) => selectCustomer(state, id))
  const updateCustomer = useCustomersStore((state) => state.updateCustomer)
  const toggleStatus = useCustomersStore((state) => state.toggleStatus)
  const orders = useOrdersStore((state) => state.orders)
  const products = useProductsStore((state) => state.products)
  const push = useAdminToastStore((state) => state.push)

  const [editOpen, setEditOpen] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', notes: '' })

  const customerOrders = useMemo(
    () =>
      orders
        .filter((order) => order.customerId === id)
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [orders, id],
  )

  const stats = useMemo(() => {
    let spending = 0
    let count = 0
    for (const order of customerOrders) {
      if (order.status === 'cancelled' || order.status === 'refunded') continue
      spending += order.total
      count += 1
    }
    return { spending, count, avg: count ? spending / count : 0 }
  }, [customerOrders])

  const wishlistProducts = useMemo(
    () =>
      (customer?.wishlist ?? [])
        .map((productId) => products.find((product) => product.id === productId))
        .filter(Boolean),
    [customer, products],
  )

  if (!customer) {
    return (
      <div>
        <PageHeader title={t('customers.profile')} />
        <div className="admin-card py-20 text-center">
          <p className="text-sm text-zinc-500">{t('customers.noCustomers')}</p>
        </div>
      </div>
    )
  }

  const openEdit = () => {
    setForm({ name: customer.name, phone: customer.phone, notes: customer.notes ?? '' })
    setEditOpen(true)
  }

  const handleSave = () => {
    updateCustomer(customer.id, {
      name: form.name.trim() || customer.name,
      phone: form.phone.trim(),
      notes: form.notes.trim(),
    })
    setEditOpen(false)
    push(t('customers.saved'))
  }

  return (
    <div>
      <PageHeader
        title={customer.name}
        subtitle={t('customers.profile')}
        backTo="/admin/customers"
        backLabel={t('customers.backToCustomers')}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => toggleStatus(customer.id)}
            >
              {customer.status === 'active'
                ? t('customers.deactivate')
                : t('customers.activate')}
            </Button>
            <Button onClick={openEdit}>
              <Pencil size={16} />
              {t('common.edit')}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4">
          <div className="admin-card p-6">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blush/20 text-xl font-semibold text-blush-dark dark:text-blush">
                {initials(customer.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-zinc-900 dark:text-white">
                  {customer.name}
                </p>
                <StatusBadge status={customer.status} map={CUSTOMER_STATUSES} size="sm" />
              </div>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail size={15} className="shrink-0 text-zinc-400" />
                <span className="truncate text-zinc-600 dark:text-zinc-300">{customer.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={15} className="shrink-0 text-zinc-400" />
                <span className="text-zinc-600 dark:text-zinc-300">{customer.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={15} className="shrink-0 text-zinc-400" />
                <span className="text-zinc-600 dark:text-zinc-300">
                  {customer.commune}, {customer.wilaya}
                </span>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="admin-card p-5">
              <p className="text-xs text-zinc-400">{t('customers.totalSpending')}</p>
              <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-white">
                {currency(stats.spending, { language })}
              </p>
            </div>
            <div className="admin-card p-5">
              <p className="text-xs text-zinc-400">{t('customers.avgOrderValue')}</p>
              <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-white">
                {currency(stats.avg, { language })}
              </p>
            </div>
          </div>

          <div className="admin-card p-5">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              {t('customers.addresses')}
            </h3>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">{customer.address}</p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {customer.commune}, {customer.wilaya}
            </p>
            {customer.notes && (
              <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                {customer.notes}
              </p>
            )}
            <dl className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">{t('customers.memberSince')}</dt>
                <dd className="font-medium text-zinc-900 dark:text-white">
                  {formatDate(customer.createdAt, { language })}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">{t('customers.lastLogin')}</dt>
                <dd className="font-medium text-zinc-900 dark:text-white">
                  {customer.lastLogin ? formatDate(customer.lastLogin, { language }) : '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="space-y-4 xl:col-span-2">
          <div className="admin-card overflow-hidden">
            <div className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                {t('customers.orderHistory')}
              </h3>
            </div>
            {customerOrders.length === 0 ? (
              <EmptyState compact title={t('customers.noOrders')} description={t('customers.noOrdersDesc')} />
            ) : (
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.orderId')}</th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.date')}</th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.qty')}</th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.total')}</th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.paymentMethod')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="cursor-pointer border-b border-zinc-100 last:border-0 hover:bg-zinc-50 dark:border-zinc-800/60 dark:hover:bg-zinc-800/40"
                        onClick={() => navigate(`/admin/orders/${order.id}`)}
                      >
                        <td className="px-5 py-3 font-medium text-blush-dark dark:text-blush">{order.id}</td>
                        <td className="px-5 py-3 text-zinc-500 dark:text-zinc-400">
                          {formatDate(order.date, { language })}
                        </td>
                        <td className="px-5 py-3 text-zinc-500 dark:text-zinc-400">{order.quantity}</td>
                        <td className="px-5 py-3 font-medium text-zinc-900 dark:text-white">
                          {currency(order.total, { language })}
                        </td>
                        <td className="px-5 py-3 text-zinc-500 dark:text-zinc-400">
                          {t(`orders.${order.paymentMethod}`)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="admin-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
              {t('customers.wishlist')}
            </h3>
            {wishlistProducts.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-400">{t('customers.noWishlist')}</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {wishlistProducts.map((product) => (
                  <div key={product.id} className="flex items-center gap-3 rounded-xl border border-zinc-100 p-2.5 dark:border-zinc-800">
                    <img src={product.image} alt={product.name} className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
                        {product.name}
                      </p>
                      <p className="text-xs text-zinc-400">{currency(product.price, { language })}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={t('customers.profile')}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSave}>{t('common.save')}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('profile.name')}
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('profile.phone')}
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('orders.orderNotes')}
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="admin-input resize-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default CustomerDetailPage
