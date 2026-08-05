import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Ban,
  CheckCircle2,
  Download,
  Mail,
  Printer,
  StickyNote,
} from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useOrdersStore, selectOrder } from '../stores/ordersStore'
import { useCustomersStore } from '../stores/customersStore'
import { useProductsStore } from '../stores/productsStore'
import { useAdminAuthStore, selectCurrentAdmin } from '../stores/adminAuthStore'
import { useAdminToastStore } from '../stores/toastStore'
import {
  ORDER_STATUSES,
  ORDER_FLOW,
  orderStatusMeta,
} from '../constants/statuses'
import { currency, formatDateTime, formatDate, initials } from '../utils/format'
import { colorNameFromHex } from '../utils/colorNames'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Modal from '../components/ui/Modal'

function Invoice({ order, language, products }) {
  const { t } = useAdminTranslation()
  const itemColor = (item) => colorNameFromHex(item.color, products)
  return (
    <div className="bg-white p-8 text-zinc-900">
      <div className="flex items-start justify-between border-b border-zinc-200 pb-6">
        <div>
          <p className="text-2xl font-bold tracking-tight">Softelle</p>
          <p className="mt-0.5 text-xs text-zinc-500">{t('login.adminBrand')}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">
            {t('orders.invoiceTitle')}
          </p>
          <p className="mt-1 text-sm font-medium">{order.orderNumber || order.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 py-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            {t('orders.billTo')}
          </p>
          <p className="mt-1.5 text-sm font-medium">{order.customerName}</p>
          <p className="text-sm text-zinc-500">{order.phone}</p>
          <p className="mt-2 text-sm text-zinc-500">
            {order.address}, {order.commune}, {order.wilaya}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            {t('orders.orderNumber')}
          </p>
          <p className="mt-1.5 text-sm font-medium">{order.orderNumber || order.id}</p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
            {t('orders.placedOn')}
          </p>
          <p className="mt-1 text-sm text-zinc-500">{formatDate(order.date, { language })}</p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-400">
            <th className="pb-2">{t('orders.products')}</th>
            <th className="pb-2 text-right">{t('orders.qty')}</th>
            <th className="pb-2 text-right">{t('orders.total')}</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, index) => (
            <tr key={`${item.productId}-${index}`} className="border-b border-zinc-100">
              <td className="py-3">
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-zinc-500">
                  {t('orders.sizeColor', { size: item.size, color: itemColor(item) })}
                </p>
              </td>
              <td className="py-3 text-right text-zinc-500">{item.quantity}</td>
              <td className="py-3 text-right font-medium">
                {currency(item.price * item.quantity, { language })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="ml-auto mt-4 w-56 space-y-1.5 text-sm">
        <div className="flex justify-between text-zinc-500">
          <span>{t('orders.subtotal')}</span>
          <span>{currency(order.subtotal, { language })}</span>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-zinc-500">
            <span>{t('orders.discount')}</span>
            <span>-{currency(order.discount, { language })}</span>
          </div>
        )}
        <div className="flex justify-between text-zinc-500">
          <span>{t('orders.deliveryFee')}</span>
          <span>{currency(order.deliveryFee, { language })}</span>
        </div>
        <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-semibold">
          <span>{t('orders.grandTotal')}</span>
          <span>{currency(order.total, { language })}</span>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-zinc-200 pt-6">
        <p className="text-sm text-zinc-500">{t('orders.thankYou')}</p>
        <p className="text-sm font-medium">
          {t('orders.paymentMethod')}: {t(`orders.${order.paymentMethod}`)}
        </p>
      </div>
    </div>
  )
}

function OrderDetailPage() {
  const { id } = useParams()
  const { t, language } = useAdminTranslation()
  const order = useOrdersStore((state) => selectOrder(state, id))
  const updateStatus = useOrdersStore((state) => state.updateStatus)
  const addTimelineNote = useOrdersStore((state) => state.addTimelineNote)
  const admin = useAdminAuthStore(selectCurrentAdmin)
  const push = useAdminToastStore((state) => state.push)
  const customers = useCustomersStore((state) => state.customers)
  const products = useProductsStore((state) => state.products)

  const [note, setNote] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [invoiceOpen, setInvoiceOpen] = useState(false)

  const customer = useMemo(
    () => customers.find((item) => item.id === order?.customerId) ?? null,
    [customers, order],
  )

  if (!order) {
    return (
      <div>
        <PageHeader title={t('orders.detailsTitle')} />
        <div className="admin-card py-20 text-center">
          <p className="text-sm text-zinc-500">{t('orders.noOrders')}</p>
        </div>
      </div>
    )
  }

  const currentIndex = ORDER_FLOW.indexOf(order.status)
  const isTerminal = currentIndex === -1
  const nextStep =
    currentIndex >= 0 && currentIndex < ORDER_FLOW.length - 1
      ? ORDER_FLOW[currentIndex + 1]
      : null

  const handleStatus = (status) => {
    updateStatus(order.id, status, { by: admin?.name ?? 'System' })
    push(t('orders.statusUpdated', { status: t(`statuses.${status}`) }))
  }

  const handleAddNote = () => {
    if (!note.trim()) return
    addTimelineNote(order.id, note.trim())
    setNote('')
    push(t('orders.noteAdded'))
  }

  const handleCancel = () => {
    updateStatus(order.id, 'cancelled', { by: admin?.name ?? 'System' })
    setConfirmCancel(false)
    push(t('orders.orderCancelled'))
  }

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title={`${t('orders.detailsTitle')} — ${order.orderNumber || order.id}`}
          subtitle={`${formatDateTime(order.date, { language })} · ${order.wilaya}`}
          backTo="/admin/orders"
          backLabel={t('orders.backToOrders')}
          actions={
            <>
              <Button variant="outline" onClick={() => setInvoiceOpen(true)}>
                <Printer size={16} />
                {t('orders.printInvoice')}
              </Button>
              {!isTerminal && !nextStep && (
                <Button
                  variant="danger"
                  onClick={() => setConfirmCancel(true)}
                >
                  <Ban size={16} />
                  {t('orders.cancelOrder')}
                </Button>
              )}
            </>
          }
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="space-y-4 xl:col-span-2">
            <div className="admin-card p-5">
              <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
                {t('orders.orderedItems')}
              </h3>
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.products')}</th>
                      <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('common.details')}</th>
                      <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.qty')}</th>
                      <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('orders.total')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item, index) => (
                      <tr key={`${item.productId}-${index}`} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/60">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <img src={item.image} alt={item.name} className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                            <span className="font-medium text-zinc-900 dark:text-white">{item.name}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-zinc-500 dark:text-zinc-400">
                          {item.size} · {colorNameFromHex(item.color, products)}
                        </td>
                        <td className="py-3 pr-4 text-right text-zinc-500 dark:text-zinc-400">{item.quantity}</td>
                        <td className="py-3 text-right font-medium text-zinc-900 dark:text-white">
                          {currency(item.price * item.quantity, { language })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ml-auto mt-4 w-full max-w-60 space-y-1.5 text-sm">
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>{t('orders.subtotal')}</span>
                  <span>{currency(order.subtotal, { language })}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                    <span>{t('orders.discount')}</span>
                    <span>-{currency(order.discount, { language })}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>{t('orders.deliveryFee')}</span>
                  <span>{currency(order.deliveryFee, { language })}</span>
                </div>
                <div className="flex justify-between border-t border-zinc-100 pt-2 text-base font-semibold text-zinc-900 dark:border-zinc-800 dark:text-white">
                  <span>{t('orders.total')}</span>
                  <span>{currency(order.total, { language })}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="admin-card p-5">
                <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
                  {t('orders.customerInfo')}
                </h3>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush/20 text-sm font-semibold text-blush-dark dark:text-blush">
                    {initials(order.customerName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                      {order.customerName}
                    </p>
                    <p className="truncate text-xs text-zinc-400">{order.phone}</p>
                  </div>
                </div>
                <p className="mt-3 truncate text-xs text-zinc-400">{customer?.email ?? '—'}</p>
                <a
                  href={`mailto:${customer?.email ?? ''}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blush-dark hover:underline dark:text-blush"
                >
                  <Mail size={13} />
                  {t('orders.contactCustomer')}
                </a>
                <dl className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-400">{t('orders.source')}</dt>
                    <dd className="font-medium capitalize text-zinc-900 dark:text-white">{order.source}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-400">{t('orders.paymentMethod')}</dt>
                    <dd className="font-medium text-zinc-900 dark:text-white">{t(`orders.${order.paymentMethod}`)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-400">{t('orders.orderId')}</dt>
                    <dd className="font-medium text-zinc-900 dark:text-white">{order.orderNumber || order.id}</dd>
                  </div>
                </dl>
              </div>

              <div className="admin-card p-5">
                <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
                  {t('orders.shippingAddress')}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300">{order.address}</p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                  {order.commune}, {order.wilaya}
                </p>
                <dl className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-400">{t('orders.deliveryFee')}</dt>
                    <dd className="font-medium text-zinc-900 dark:text-white">{currency(order.deliveryFee, { language })}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500 dark:text-zinc-400">{t('orders.expectedDelivery')}</dt>
                    <dd className="font-medium text-zinc-900 dark:text-white">{t('orders.estimated')}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="admin-card p-5">
              <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
                {t('orders.orderNotes')}
              </h3>
              {order.notes && (
                <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  {order.notes}
                </p>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && handleAddNote()}
                  placeholder={t('orders.notePlaceholder')}
                  className="admin-input flex-1"
                />
                <Button variant="outline" onClick={handleAddNote}>
                  <StickyNote size={16} />
                  {t('orders.addNote')}
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="admin-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {t('orders.updateStatus')}
                </h3>
                <StatusBadge status={order.status} map={ORDER_STATUSES} size="sm" />
              </div>
              {nextStep && (
                <Button
                  className="w-full"
                  onClick={() => handleStatus(nextStep)}
                >
                  <CheckCircle2 size={16} />
                  {t(`statuses.${nextStep}`)}
                </Button>
              )}
              <select
                value={order.status}
                onChange={(event) => handleStatus(event.target.value)}
                className="admin-input mt-2"
              >
                {Object.keys(ORDER_STATUSES).map((key) => (
                  <option key={key} value={key}>
                    {t(`statuses.${key}`)}
                  </option>
                ))}
              </select>
              <p className="mt-3 text-xs text-zinc-400 dark:text-zinc-500">
                {t('orders.orderTimeline')}
              </p>
            </div>

            <div className="admin-card p-5">
              <h3 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-white">
                {t('orders.orderTimeline')}
              </h3>
              {order.timeline.length === 0 ? (
                <p className="py-6 text-center text-sm text-zinc-400">{t('orders.noTimeline')}</p>
              ) : (
                <ol className="relative space-y-5 border-l border-zinc-200 pl-5 dark:border-zinc-800">
                  {[...order.timeline].reverse().map((entry, index) => {
                    const meta = orderStatusMeta(entry.status)
                    return (
                      <li key={`${entry.status}-${index}`} className="relative">
                        <span
                          className="absolute -left-2.5 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800"
                        >
                          <meta.Icon size={12} style={{ color: meta.hex }} />
                        </span>
                        <div className="flex items-center justify-between gap-3">
                          <StatusBadge status={entry.status} map={ORDER_STATUSES} size="sm" />
                          <span className="shrink-0 text-[11px] text-zinc-400">
                            {formatDateTime(entry.date, { language })}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{entry.note}</p>
                        )}
                        <p className="mt-0.5 text-[11px] text-zinc-400">{entry.by}</p>
                      </li>
                    )
                  })}
                </ol>
              )}
            </div>
          </div>
        </div>

        <ConfirmDialog
          open={confirmCancel}
          onClose={() => setConfirmCancel(false)}
          onConfirm={handleCancel}
          title={t('orders.cancelOrder')}
        />

        <Modal
          open={invoiceOpen}
          onClose={() => setInvoiceOpen(false)}
          size="lg"
          hideClose
          footer={
            <>
              <Button variant="outline" onClick={() => setInvoiceOpen(false)}>
                {t('common.close')}
              </Button>
              <Button onClick={() => window.print()}>
                <Download size={16} />
                {t('orders.printInvoice')}
              </Button>
            </>
          }
        >
          <Invoice order={order} language={language} products={products} />
        </Modal>
      </div>

      <div className="hidden print:block">
        <Invoice order={order} language={language} products={products} />
      </div>
    </div>
  )
}

export default OrderDetailPage
