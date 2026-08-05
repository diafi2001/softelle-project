import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  CreditCard,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useOrdersStore } from '../stores/ordersStore'
import { useProductsStore } from '../stores/productsStore'
import { useCustomersStore } from '../stores/customersStore'
import { useAdminUiStore } from '../stores/uiStore'
import { computeAnalytics, monthKey } from '../utils/analytics'
import { currency, formatNumber, monthLabel } from '../utils/format'
import { ORDER_STATUSES } from '../constants/statuses'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import StatusBadge from '../components/ui/StatusBadge'
import Badge from '../components/ui/Badge'
import { useSettingsStore } from '../stores/settingsStore'

const PALETTE = ['#d4a7a0', '#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#14b8a6', '#3b82f6']

function DashboardChartTooltip({ active, payload, label, language, money }) {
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

function DonutLegend({ data, colorKey, labelKey, valueKey, money, language }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {data.map((item) => (
        <li key={item[labelKey]} className="flex items-center justify-between gap-2 text-sm">
          <span className="flex min-w-0 items-center gap-2 text-zinc-600 dark:text-zinc-300">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item[colorKey] }} />
            <span className="truncate">{item[labelKey]}</span>
          </span>
          <span className="shrink-0 font-medium text-zinc-900 dark:text-white">
            {money
              ? currency(item[valueKey], { language })
              : formatNumber(item[valueKey], { language })}
          </span>
        </li>
      ))}
    </ul>
  )
}

function DashboardPage() {
  const { t, language } = useAdminTranslation()
  const navigate = useNavigate()
  const theme = useAdminUiStore((state) => state.theme)
  const orders = useOrdersStore((state) => state.orders)
  const products = useProductsStore((state) => state.products)
  const customers = useCustomersStore((state) => state.customers)
  const settings = useSettingsStore((state) => state.settings)

  const analytics = useMemo(
    () => computeAnalytics({ orders, products, customers }),
    [orders, products, customers],
  )

  const { kpis, series, topProducts, revenueByWilaya, deliveryPerformance, inventory } = analytics

  const axisColor = theme === 'dark' ? '#52525b' : '#d4d4d8'
  const gridColor = theme === 'dark' ? '#3f3f46' : '#f4f4f5'
  const last = series[11] ?? { revenue: 0, orders: 0 }
  const prev = series[10] ?? last
  const revenueDelta = prev.revenue ? ((last.revenue - prev.revenue) / prev.revenue) * 100 : 0
  const ordersDelta = prev.orders ? ((last.orders - prev.orders) / prev.orders) * 100 : 0

  const thisMonth = series[11]
  const deliveryData = deliveryPerformance
    .filter((item) => item.count > 0)
    .map((item, index) => ({
      key: item.key,
      label: t(`statuses.${item.key}`),
      value: item.count,
      color: ORDER_STATUSES[item.key]?.hex ?? PALETTE[index % PALETTE.length],
    }))

  const latestOrders = orders.slice(0, 6)
  const lowStock = products
    .filter((product) => product.stock <= 8)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5)

  const compactCurrency = (value) =>
    value >= 1000
      ? `${currency(value / 1000, { language, digits: 1 })}k`
      : currency(value, { language, digits: 0 })

  return (
    <div>
      <PageHeader
        eyebrow={t('dashboard.eyebrow')}
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label={t('dashboard.totalRevenue')}
          value={currency(kpis.totalRevenue, { language })}
          icon={DollarSign}
          tone="green"
          delta={Number(revenueDelta.toFixed(1))}
          deltaLabel={t('dashboard.vsLast')}
          onClick={() => navigate('/admin/analytics')}
        />
        <StatCard
          label={t('dashboard.todayOrders')}
          value={formatNumber(kpis.todayOrders, { language })}
          icon={ShoppingBag}
          tone="blue"
          hint={t('dashboard.totalOrders')}
          onClick={() => navigate('/admin/orders')}
        />
        <StatCard
          label={t('dashboard.totalOrders')}
          value={formatNumber(kpis.totalOrders, { language })}
          icon={Package}
          tone="violet"
          delta={Number(ordersDelta.toFixed(1))}
          deltaLabel={t('dashboard.vsLast')}
          onClick={() => navigate('/admin/orders')}
        />
        <StatCard
          label={t('dashboard.avgOrderValue')}
          value={currency(kpis.avgOrderValue, { language })}
          icon={CreditCard}
          tone="sky"
        />
        <StatCard
          label={t('dashboard.conversionRate')}
          value={`${kpis.conversionRate.toFixed(2)}%`}
          icon={TrendingUp}
          tone="amber"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title={t('dashboard.revenueTrend')}
          subtitle={t('dashboard.monthlySales')}
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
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
                content={<DashboardChartTooltip language={language} money />}
                cursor={{ stroke: axisColor, strokeDasharray: '4 4' }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#d4a7a0"
                strokeWidth={2.5}
                fill="url(#revenueFill)"
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={t('dashboard.salesByMonth')}
          subtitle={`${t('dashboard.monthlySales')} · ${monthLabel(thisMonth.label, { language })}`}
        >
          <ResponsiveContainer width="100%" height={280}>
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
                content={<DashboardChartTooltip language={language} />}
                cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
              />
              <Bar dataKey="orders" radius={[6, 6, 0, 0]} maxBarSize={28}>
                {series.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={monthKey(entry.label) === monthKey(thisMonth.label) ? '#d4a7a0' : '#e5d5d0'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title={t('dashboard.deliveryPerformance')}
          subtitle={t('dashboard.deliveryPerformance')}
        >
          <div className="flex items-center justify-center">
            <div className="relative h-44 w-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deliveryData}
                    dataKey="value"
                    nameKey="key"
                    innerRadius={54}
                    outerRadius={80}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {deliveryData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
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
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-semibold text-zinc-900 dark:text-white">
                  {formatNumber(kpis.totalOrders, { language })}
                </span>
                <span className="text-xs text-zinc-400">{t('dashboard.totalOrders')}</span>
              </div>
            </div>
          </div>
          <DonutLegend
            data={deliveryData}
            colorKey="color"
            labelKey="label"
            valueKey="value"
            language={language}
          />
        </ChartCard>

        <ChartCard
          title={t('dashboard.revenueByWilaya')}
          subtitle={t('dashboard.revenueByWilaya')}
        >
          <ul className="space-y-3">
            {revenueByWilaya.slice(0, 6).map((item, index) => {
              const max = revenueByWilaya[0]?.revenue ?? 1
              return (
                <li key={item.wilaya}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-zinc-600 dark:text-zinc-300">{item.wilaya}</span>
                    <span className="font-medium text-zinc-900 dark:text-white">
                      {currency(item.revenue, { language })}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-blush-dark dark:bg-blush"
                      style={{ width: `${Math.max(6, (item.revenue / max) * 100)}%` }}
                    />
                  </div>
                  {index === 5 && revenueByWilaya.length > 6 && (
                    <p className="mt-3 text-xs text-zinc-400">
                      +{revenueByWilaya.length - 6} {t('common.results')}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </ChartCard>

        <ChartCard
          title={t('dashboard.topProducts')}
          subtitle={t('dashboard.topProducts')}
          footer={
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blush-dark hover:underline dark:text-blush"
            >
              {t('dashboard.viewAll')} <ArrowRight size={14} />
            </Link>
          }
        >
          <ul className="space-y-3.5">
            {topProducts.length === 0 ? (
              <li className="py-8 text-center text-sm text-zinc-400">
                {t('common.nothingYet')}
              </li>
            ) : (
              topProducts.slice(0, 5).map((product, index) => (
                <li key={product.productId} className="flex items-center gap-3">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-zinc-100 text-[0.65rem] font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                    {index + 1}
                  </span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {formatNumber(product.quantity, { language })} · {currency(product.revenue, { language })}
                    </p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="admin-card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              {t('dashboard.latestOrders')}
            </h3>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-blush-dark hover:underline dark:text-blush"
            >
              {t('dashboard.viewAll')} <ArrowRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('common.name')}</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('common.total')}</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">{t('common.status')}</th>
                  <th className="hidden px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-zinc-400 md:table-cell">{t('common.date')}</th>
                </tr>
              </thead>
              <tbody>
                {latestOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="cursor-pointer border-b border-zinc-100 transition-colors last:border-0 hover:bg-zinc-50 dark:border-zinc-800/60 dark:hover:bg-zinc-800/40"
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-zinc-900 dark:text-white">{order.customerName}</p>
                      <p className="text-xs text-zinc-400">{order.orderNumber || order.id} · {order.wilaya}</p>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-zinc-900 dark:text-white">
                      {currency(order.total, { language })}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} map={ORDER_STATUSES} size="sm" />
                    </td>
                    <td className="hidden px-5 py-3.5 text-right text-zinc-500 md:table-cell dark:text-zinc-400">
                      {monthLabel(order.date, { language })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ChartCard
          title={t('dashboard.lowStockProducts')}
          subtitle={`${settings.store.name} · ${inventory.lowStock}`}
        >
          {lowStock.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-400">{t('common.nothingYet')}</p>
          ) : (
            <ul className="space-y-3.5">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-400">{product.sku}</p>
                  </div>
                  <Badge tone={product.stock === 0 ? 'red' : 'amber'} icon={TriangleAlert}>
                    {product.stock === 0
                      ? t('products.outOfStock')
                      : `${product.stock} ${t('common.quantity')}`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>
      </div>
    </div>
  )
}

export default DashboardPage
