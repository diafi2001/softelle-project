import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useCustomersStore } from '../stores/customersStore'
import { useOrdersStore } from '../stores/ordersStore'
import { CUSTOMER_STATUSES } from '../constants/statuses'
import { currency, initials, timeAgo } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'

function CustomersPage() {
  const { t, language } = useAdminTranslation()
  const navigate = useNavigate()
  const customers = useCustomersStore((state) => state.customers)
  const orders = useOrdersStore((state) => state.orders)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [sortKey, setSortKey] = useState('spending')
  const [sortDir, setSortDir] = useState('desc')

  const orderStats = useMemo(() => {
    const map = {}
    for (const order of orders) {
      if (order.status === 'cancelled' || order.status === 'refunded') continue
      const stats = map[order.customerId] ?? { count: 0, spending: 0 }
      stats.count += 1
      stats.spending += order.total
      map[order.customerId] = stats
    }
    return map
  }, [orders])

  const rows = useMemo(
    () =>
      customers.map((customer) => {
        const stats = orderStats[customer.id] ?? { count: 0, spending: 0 }
        return {
          ...customer,
          orderCount: stats.count,
          spending: Number(stats.spending.toFixed(2)),
        }
      }),
    [customers, orderStats],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return rows.filter((customer) => {
      if (query) {
        const haystack = `${customer.name} ${customer.email} ${customer.phone} ${customer.wilaya}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (status !== 'all' && customer.status !== status) return false
      return true
    })
  }, [rows, search, status])

  const columns = [
    {
      key: 'name',
      label: t('customers.customer'),
      sortable: true,
      sortValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/20 text-xs font-semibold text-blush-dark dark:text-blush">
            {initials(row.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-zinc-900 dark:text-white">{row.name}</p>
            <p className="truncate text-xs text-zinc-400">{row.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      label: t('customers.contact'),
      render: (row) => (
        <div>
          <p className="text-zinc-600 dark:text-zinc-300">{row.email}</p>
          <p className="text-xs text-zinc-400">{row.phone}</p>
        </div>
      ),
    },
    {
      key: 'location',
      label: t('customers.location'),
      render: (row) => (
        <span className="text-zinc-600 dark:text-zinc-300">
          {row.wilaya} · {row.commune}
        </span>
      ),
    },
    {
      key: 'orders',
      label: t('customers.orders'),
      sortable: true,
      sortValue: (row) => row.orderCount,
      align: 'right',
      render: (row) => (
        <span className="font-medium text-zinc-900 dark:text-white">{row.orderCount}</span>
      ),
    },
    {
      key: 'spending',
      label: t('customers.spending'),
      sortable: true,
      sortValue: (row) => row.spending,
      align: 'right',
      render: (row) => (
        <span className="font-medium text-zinc-900 dark:text-white">
          {currency(row.spending, { language })}
        </span>
      ),
    },
    {
      key: 'lastLogin',
      label: t('customers.lastLogin'),
      sortable: true,
      sortValue: (row) => (row.lastLogin ? new Date(row.lastLogin).getTime() : 0),
      render: (row) => (
        <span className="text-zinc-500 dark:text-zinc-400">
          {row.lastLogin ? timeAgo(row.lastLogin, { language }) : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('customers.status'),
      render: (row) => <StatusBadge status={row.status} map={CUSTOMER_STATUSES} size="sm" />,
    },
  ]

  return (
    <div>
      <PageHeader title={t('customers.title')} subtitle={t('customers.subtitle')} />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder={t('common.searchPlaceholder')}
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
          <option value="all">{t('common.all')}</option>
          {Object.keys(CUSTOMER_STATUSES).map((key) => (
            <option key={key} value={key}>
              {t(`common.${key}`)}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.id}
        onRowClick={(row) => navigate(`/admin/customers/${row.id}`)}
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
            title={t('customers.noCustomers')}
            description={t('customers.noCustomersDesc')}
          />
        }
      />
    </div>
  )
}

export default CustomersPage
