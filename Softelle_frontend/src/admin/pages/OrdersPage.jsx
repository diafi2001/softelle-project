import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, Search } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useOrdersStore } from '../stores/ordersStore'
import { ORDER_STATUSES } from '../constants/statuses'
import { WILAYA_NAMES } from '../../constants/wilayas'
import { currency, formatDate } from '../utils/format'
import { downloadCSV } from '../utils/export'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'

function OrdersPage() {
  const { t, language } = useAdminTranslation()
  const navigate = useNavigate()
  const orders = useOrdersStore((state) => state.orders)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [payment, setPayment] = useState('all')
  const [wilaya, setWilaya] = useState('all')
  const [page, setPage] = useState(1)
  const [sortKey, setSortKey] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [apiWilayas, setApiWilayas] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/wilayas')
      .then((response) => {
        if (!response.ok) throw new Error('wilayas')
        return response.json()
      })
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setApiWilayas(data.map((wilaya) => wilaya.name).filter(Boolean))
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  const wilayas = useMemo(() => {
    const fromOrders = orders.map((order) => order.wilaya).filter(Boolean)
    const names = apiWilayas ?? WILAYA_NAMES
    return [...new Set([...names, ...fromOrders])].sort()
  }, [orders, apiWilayas])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return orders.filter((order) => {
      if (query) {
        const itemText = (order.items ?? [])
          .map((item) => `${item.name ?? ''} ${item.color ?? ''}`)
          .join(' ')
        const haystack =
          `${order.id} ${order.orderNumber} ${order.customerName} ${order.phone} ${order.wilaya} ${order.commune} ${itemText}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (status !== 'all' && order.status !== status) return false
      if (payment !== 'all' && order.paymentMethod !== payment) return false
      if (wilaya !== 'all' && order.wilaya !== wilaya) return false
      return true
    })
  }, [orders, search, status, payment, wilaya])

  const columns = [
    {
      key: 'id',
      label: t('orders.orderId'),
      sortable: true,
      sortValue: (row) => row.id,
      render: (row) => (
        <span className="font-medium text-blush-dark dark:text-blush">{row.orderNumber || row.id}</span>
      ),
    },
    {
      key: 'customer',
      label: t('orders.customer'),
      sortable: true,
      sortValue: (row) => row.customerName,
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-900 dark:text-white">{row.customerName}</p>
          <p className="text-xs text-zinc-400">{row.phone}</p>
        </div>
      ),
    },
    {
      key: 'wilaya',
      label: t('orders.wilaya'),
      sortable: true,
      sortValue: (row) => row.wilaya,
      render: (row) => (
        <span className="text-zinc-600 dark:text-zinc-300">
          {row.wilaya} · {row.commune}
        </span>
      ),
    },
    {
      key: 'payment',
      label: t('orders.payment'),
      render: (row) => (
        <span className="text-zinc-600 dark:text-zinc-300">
          {t(`orders.${row.paymentMethod}`)}
        </span>
      ),
    },
    {
      key: 'total',
      label: t('orders.total'),
      sortable: true,
      sortValue: (row) => row.total,
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-zinc-900 dark:text-white">
          {currency(row.total, { language })}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('common.status'),
      sortable: true,
      sortValue: (row) => row.status,
      render: (row) => <StatusBadge status={row.status} map={ORDER_STATUSES} size="sm" />,
    },
    {
      key: 'date',
      label: t('common.date'),
      sortable: true,
      sortValue: (row) => new Date(row.date).getTime(),
      render: (row) => (
        <span className="text-zinc-500 dark:text-zinc-400">
          {formatDate(row.date, { language })}
        </span>
      ),
    },
  ]

  const handleExport = () => {
    const rows = filtered.map((order) => ({
      id: order.id,
      customer: order.customerName,
      phone: order.phone,
      wilaya: order.wilaya,
      commune: order.commune,
      items: order.quantity,
      subtotal: order.subtotal,
      discount: order.discount,
      delivery: order.deliveryFee,
      total: order.total,
      payment: order.paymentMethod,
      status: order.status,
      date: order.date,
    }))
    downloadCSV(`softelle-orders-${Date.now()}.csv`, rows)
  }

  return (
    <div>
      <PageHeader
        title={t('orders.title')}
        subtitle={t('orders.subtitle')}
        actions={
          <Button variant="outline" onClick={handleExport}>
            <Download size={16} />
            {t('common.exportCsv')}
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="relative xl:col-span-2">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder={t('orders.search')}
            className="admin-input pl-10"
          />
        </div>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setPage(1)
          }}
          className="admin-input"
        >
          <option value="all">{t('orders.allStatuses')}</option>
          {Object.keys(ORDER_STATUSES).map((key) => (
            <option key={key} value={key}>
              {t(`statuses.${key}`)}
            </option>
          ))}
        </select>
        <select
          value={payment}
          onChange={(event) => {
            setPayment(event.target.value)
            setPage(1)
          }}
          className="admin-input"
        >
          <option value="all">{t('orders.allPayments')}</option>
          <option value="cod">{t('orders.cod')}</option>
          <option value="card">{t('orders.card')}</option>
        </select>
        <select
          value={wilaya}
          onChange={(event) => {
            setWilaya(event.target.value)
            setPage(1)
          }}
          className="admin-input"
        >
          <option value="all">{t('orders.allWilayas')}</option>
          {wilayas.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.id}
        onRowClick={(row) => navigate(`/admin/orders/${row.id}`)}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={(key, dir) => {
          setSortKey(key)
          setSortDir(dir)
        }}
        emptyState={
          <EmptyState
            title={t('orders.noOrders')}
            description={t('orders.noOrdersDesc')}
          />
        }
      />
    </div>
  )
}

export default OrdersPage
