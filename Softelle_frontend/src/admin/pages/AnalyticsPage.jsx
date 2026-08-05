import { useEffect, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CreditCard,
  DollarSign,
  Package,
  Percent,
  RefreshCcw,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useOrdersStore } from '../stores/ordersStore'
import { useProductsStore } from '../stores/productsStore'
import { useCustomersStore } from '../stores/customersStore'
import { useAdminUiStore } from '../stores/uiStore'
import { api } from '../lib/api'
import { computeAnalytics } from '../utils/analytics'
import { currency, formatNumber, monthLabel } from '../utils/format'
import { ORDER_STATUSES } from '../constants/statuses'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import Tabs from '../components/ui/Tabs'

const PALETTE = ['#d4a7a0', '#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#14b8a6', '#3b82f6']

const RANGES = ['last7', 'last30', 'last90', 'last12']

function AnalyticsTooltip({ active, payload, label, language, money }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
      <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {monthLabel(label, { language })}
      </p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color ?? entry.fill }} />
          {money ? currency(entry.value, { language }) : formatNumber(entry.value, { language })}
        </p>
      ))}
    </div>
  )
}

function AnalyticsPage() {
  const { t, language } = useAdminTranslation()
  const theme = useAdminUiStore((state) => state.theme)
  const orders = useOrdersStore((state) => state.orders)
  const products = useProductsStore((state) => state.products)
  const customers = useCustomersStore((state) => state.customers)

  const [range, setRange] = useState('last12')
  const [visits, setVisits] = useState(null)

  useEffect(() => {
    let cancelled = false
    api
      .get('/visits?days=370')
      .then((data) => {
        if (!cancelled) setVisits(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const analytics = useMemo(
    () => computeAnalytics({ orders, products, customers, visits }),
    [orders, products, customers, visits],
  )

  const axisColor = theme === 'dark' ? '#52525b' : '#d4d4d8'
  const gridColor = theme === 'dark' ? '#3f3f46' : '#f4f4f5'
  const rangeMonths = range === 'last7' ? 1 : range === 'last30' ? 1 : range === 'last90' ? 3 : 12

  const series = useMemo(() => {
    if (range === 'last12') return analytics.series
    return analytics.series.slice(-rangeMonths)
  }, [analytics.series, range, rangeMonths])

  const period = useMemo(() => {
    const revenue = series.reduce((sum, item) => sum + item.revenue, 0)
    const count = series.reduce((sum, item) => sum + item.orders, 0)
    const newCustomers = series.reduce((sum, item) => sum + item.customers, 0)
    const visitors = series.reduce((sum, item) => sum + item.visitors, 0)
    return {
      revenue,
      orders: count,
      newCustomers,
      visitors,
      conversion: visitors ? (count / visitors) * 100 : 0,
      aov: count ? revenue / count : 0,
    }
  }, [series])

  const { topCategories, revenueByWilaya, deliveryPerformance, paymentSplit, repeatRate, inventory } = analytics

  const categoryData = topCategories.map((item, index) => ({
    name: item.category,
    value: item.revenue,
    color: PALETTE[index % PALETTE.length],
  }))
  const paymentData = [
    { name: t('orders.cod'), value: paymentSplit.cod, color: '#d4a7a0' },
    { name: t('orders.card'), value: paymentSplit.card, color: '#0ea5e9' },
  ]
  const deliveryData = deliveryPerformance
    .filter((item) => item.count > 0)
    .map((item, index) => ({
      name: t(`statuses.${item.key}`),
      value: item.count,
      color: ORDER_STATUSES[item.key]?.hex ?? PALETTE[index % PALETTE.length],
    }))

  const compactCurrency = (value) =>
    value >= 1000
      ? `${currency(value / 1000, { language, digits: 1 })}k`
      : currency(value, { language, digits: 0 })

  return (
    <div>
      <PageHeader
        title={t('analytics.title')}
        subtitle={t('analytics.subtitle')}
        actions={
          <Tabs
            items={RANGES.map((key) => ({ key, label: t(`analytics.${key}`) }))}
            active={range}
            onChange={setRange}
          />
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label={t('analytics.revenue')} value={currency(period.revenue, { language })} icon={DollarSign} tone="green" />
        <StatCard label={t('analytics.orders')} value={formatNumber(period.orders, { language })} icon={ShoppingBag} tone="blue" />
        <StatCard label={t('analytics.avgOrderValue')} value={currency(period.aov, { language })} icon={CreditCard} tone="violet" />
        <StatCard label={t('analytics.conversionRate')} value={`${period.conversion.toFixed(2)}%`} icon={Percent} tone="amber" />
        <StatCard label={t('analytics.repeatRate')} value={`${repeatRate.toFixed(1)}%`} icon={RefreshCcw} tone="teal" />
        <StatCard label={t('analytics.visitors')} value={formatNumber(period.visitors, { language })} icon={Users} tone="sky" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title={t('analytics.revenueByMonth')} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="analyticsRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4a7a0" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#d4a7a0" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tickFormatter={(value) => monthLabel(value, { language })}
                tick={{ fontSize: 12, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                dy={8}
              />
              <YAxis
                tickFormatter={compactCurrency}
                tick={{ fontSize: 12, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip
                content={<AnalyticsTooltip language={language} money />}
                cursor={{ stroke: axisColor, strokeDasharray: '4 4' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#d4a7a0" strokeWidth={2.5} fill="url(#analyticsRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={t('analytics.ordersByMonth')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tickFormatter={(value) => monthLabel(value, { language })}
                tick={{ fontSize: 12, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                dy={8}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                content={<AnalyticsTooltip language={language} />}
                cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
              />
              <Bar dataKey="orders" radius={[6, 6, 0, 0]} fill="#d4a7a0" maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title={t('analytics.customerGrowth')}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tickFormatter={(value) => monthLabel(value, { language })}
                tick={{ fontSize: 12, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                dy={8}
              />
              <YAxis
                tick={{ fontSize: 12, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                width={36}
              />
              <Tooltip
                content={<AnalyticsTooltip language={language} />}
                cursor={{ stroke: axisColor }}
              />
              <Line type="monotone" dataKey="cumulativeCustomers" stroke="#8b5cf6" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="customers" stroke="#d4a7a0" strokeWidth={2} dot={false} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={t('analytics.revenueByWilaya')}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={revenueByWilaya.slice(0, 8)} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
              <XAxis
                type="number"
                tickFormatter={compactCurrency}
                tick={{ fontSize: 11, fill: axisColor }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="wilaya"
                tick={{ fontSize: 11, fill: axisColor }}
                axisLine={false}
                tickLine={false}
                width={80}
              />
              <Tooltip
                cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
                formatter={(value) => currency(value, { language })}
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${gridColor}`,
                  background: theme === 'dark' ? '#18181b' : '#fff',
                  fontSize: 13,
                }}
              />
              <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={20}>
                {revenueByWilaya.slice(0, 8).map((entry, index) => (
                  <Cell key={entry.wilaya} fill={PALETTE[index % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title={t('analytics.topCategories')}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3} strokeWidth={0}>
                {categoryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => currency(value, { language })}
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${gridColor}`,
                  background: theme === 'dark' ? '#18181b' : '#fff',
                  fontSize: 13,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <ul className="mt-4 space-y-2">
            {categoryData.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-zinc-600 dark:text-zinc-300">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.color }} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 font-medium text-zinc-900 dark:text-white">
                  {currency(item.value, { language })}
                </span>
              </li>
            ))}
          </ul>
        </ChartCard>

        <ChartCard title={t('analytics.deliveryPerformance')}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={deliveryData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3} strokeWidth={0}>
                {deliveryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatNumber(value, { language })}
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${gridColor}`,
                  background: theme === 'dark' ? '#18181b' : '#fff',
                  fontSize: 13,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <ul className="mt-4 space-y-2">
            {deliveryData.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-zinc-600 dark:text-zinc-300">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.color }} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 font-medium text-zinc-900 dark:text-white">
                  {formatNumber(item.value, { language })}
                </span>
              </li>
            ))}
          </ul>
        </ChartCard>

        <div className="space-y-4">
          <ChartCard title={t('analytics.paymentMethods')}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={paymentData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={66} paddingAngle={3} strokeWidth={0}>
                  {paymentData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatNumber(value, { language })}
                  contentStyle={{
                    borderRadius: 12,
                    border: `1px solid ${gridColor}`,
                    background: theme === 'dark' ? '#18181b' : '#fff',
                    fontSize: 13,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <ul className="mt-3 flex justify-center gap-5">
              {paymentData.map((item) => (
                <li key={item.name} className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
                  {item.name} · {formatNumber(item.value, { language })}
                </li>
              ))}
            </ul>
          </ChartCard>

          <div className="admin-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
              {t('analytics.inventory')}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-800/50">
                <p className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <Package size={13} />
                  {t('analytics.inventoryValue')}
                </p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                  {currency(inventory.inventoryValue, { language })}
                </p>
              </div>
              <div className="rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-800/50">
                <p className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <TrendingUp size={13} />
                  {t('analytics.totalUnits')}
                </p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                  {formatNumber(inventory.totalUnits, { language })}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3.5 dark:bg-amber-500/10">
                <p className="text-xs text-amber-600 dark:text-amber-400">{t('analytics.lowStock')}</p>
                <p className="mt-1 text-lg font-semibold text-amber-700 dark:text-amber-300">
                  {formatNumber(inventory.lowStock, { language })}
                </p>
              </div>
              <div className="rounded-xl bg-red-50 p-3.5 dark:bg-red-500/10">
                <p className="text-xs text-red-600 dark:text-red-400">{t('analytics.outOfStock')}</p>
                <p className="mt-1 text-lg font-semibold text-red-700 dark:text-red-300">
                  {formatNumber(inventory.outOfStock, { language })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPage
