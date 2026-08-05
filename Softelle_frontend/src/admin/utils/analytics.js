import { ORDER_STATUSES } from '../constants/statuses'

const DAY = 86400000
const now = () => new Date()

export function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function computeAnalytics({ orders, products, customers, visits }) {
  const current = now()

  const visitsByMonth = {}
  let totalVisitors = 0
  for (const visit of visits ?? []) {
    totalVisitors += visit.count
    const key = monthKey(new Date(visit.date))
    visitsByMonth[key] = (visitsByMonth[key] ?? 0) + visit.count
  }

  const revenueStatuses = ['pending', 'confirmed', 'preparing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'completed', 'returned']
  const paidStatuses = ['delivered', 'completed']

  const totalRevenue = orders
    .filter((order) => revenueStatuses.includes(order.status))
    .reduce((sum, order) => sum + order.total, 0)

  const deliveredRevenue = orders
    .filter((order) => paidStatuses.includes(order.status))
    .reduce((sum, order) => sum + order.total, 0)

  const totalOrders = orders.length
  const todayOrders = orders.filter(
    (order) => monthKey(new Date(order.date)) === monthKey(current) && new Date(order.date).getDate() === current.getDate(),
  ).length

  const statusCounts = Object.keys(ORDER_STATUSES).reduce((acc, key) => {
    acc[key] = orders.filter((order) => order.status === key).length
    return acc
  }, {})

  const totalProducts = products.length
  const totalCustomers = customers.length
  const activeCustomers = customers.filter((customer) => customer.status === 'active').length

  const monthlyVisitors = visits == null ? 4200 + totalOrders * 14 : totalVisitors
  const conversionRate = Math.min(99, (totalOrders / Math.max(monthlyVisitors, 1)) * 100)

  const completedOrders = orders.filter((order) => paidStatuses.includes(order.status)).length
  const avgOrderValue = completedOrders ? deliveredRevenue / completedOrders : 0

  const thirtyDaysAgo = new Date(current.getTime() - 30 * DAY)
  const monthlySales = orders
    .filter((order) => new Date(order.date) >= thirtyDaysAgo && paidStatuses.includes(order.status))
    .reduce((sum, order) => sum + order.total, 0)

  const series = []
  let cumulativeCustomers = 0
  for (let i = 11; i >= 0; i--) {
    const date = new Date(current.getFullYear(), current.getMonth() - i, 1)
    const start = date
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 1)
    const monthOrders = orders.filter((order) => {
      const d = new Date(order.date)
      return d >= start && d < end
    })
    const revenue = monthOrders
      .filter((order) => revenueStatuses.includes(order.status))
      .reduce((sum, order) => sum + order.total, 0)
    const newCustomers = customers.filter((customer) => {
      const d = new Date(customer.createdAt)
      return d >= start && d < end
    }).length
    cumulativeCustomers += newCustomers
    series.push({
      key: monthKey(date),
      label: date,
      revenue: Number(revenue.toFixed(2)),
      orders: monthOrders.length,
      customers: newCustomers,
      cumulativeCustomers,
      visitors: visits == null
        ? Math.round(monthlyVisitors * (0.65 + (11 - i) * 0.04))
        : visitsByMonth[monthKey(date)] ?? 0,
    })
  }

  const productSales = {}
  for (const order of orders) {
    if (order.status === 'cancelled' || order.status === 'refunded') continue
    for (const item of order.items) {
      if (!productSales[item.productId]) {
        productSales[item.productId] = {
          productId: item.productId,
          name: item.name,
          image: item.image,
          quantity: 0,
          revenue: 0,
        }
      }
      productSales[item.productId].quantity += item.quantity
      productSales[item.productId].revenue += item.price * item.quantity
    }
  }
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 8)
    .map((item) => ({ ...item, revenue: Number(item.revenue.toFixed(2)) }))

  const categoryRevenue = {}
  for (const order of orders) {
    if (order.status === 'cancelled' || order.status === 'refunded') continue
    for (const item of order.items) {
      const product = products.find((product) => product.id === item.productId)
      const category = product?.category ?? 'Other'
      categoryRevenue[category] = (categoryRevenue[category] ?? 0) + item.price * item.quantity
    }
  }
  const topCategories = Object.entries(categoryRevenue)
    .map(([category, revenue]) => ({ category, revenue: Number(revenue.toFixed(2)) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8)

  const wilayaRevenue = {}
  for (const order of orders) {
    if (order.status === 'cancelled' || order.status === 'refunded') continue
    wilayaRevenue[order.wilaya] = (wilayaRevenue[order.wilaya] ?? 0) + order.total
  }
  const revenueByWilaya = Object.entries(wilayaRevenue)
    .map(([wilaya, revenue]) => ({ wilaya, revenue: Number(revenue.toFixed(2)) }))
    .sort((a, b) => b.revenue - a.revenue)

  const deliveryPerformance = Object.entries(statusCounts).map(([key, count]) => ({
    key,
    count,
  }))

  const paymentSplit = {
    cod: orders.filter((order) => order.paymentMethod === 'cod').length,
    card: orders.filter((order) => order.paymentMethod === 'card').length,
  }

  const customerOrderCount = {}
  for (const order of orders) {
    customerOrderCount[order.customerId] = (customerOrderCount[order.customerId] ?? 0) + 1
  }
  const repeatCustomers = customers.filter(
    (customer) => (customerOrderCount[customer.id] ?? 0) > 1,
  ).length
  const repeatRate = customers.length ? (repeatCustomers / customers.length) * 100 : 0

  const inventory = {
    totalUnits: products.reduce((sum, product) => sum + product.stock, 0),
    reservedUnits: products.reduce((sum, product) => sum + product.reserved, 0),
    availableUnits: products.reduce((sum, product) => sum + product.stock - product.reserved, 0),
    lowStock: products.filter((product) => product.stock <= 8 && product.stock > 0).length,
    outOfStock: products.filter((product) => product.stock === 0).length,
    inventoryValue: products.reduce((sum, product) => sum + product.stock * product.price, 0),
  }

  return {
    kpis: {
      totalRevenue,
      totalOrders,
      todayOrders,
      statusCounts,
      totalCustomers,
      activeCustomers,
      totalProducts,
      conversionRate,
      avgOrderValue,
      monthlySales,
      visitors: monthlyVisitors,
      deliveredRevenue,
    },
    series,
    topProducts,
    topCategories,
    revenueByWilaya,
    deliveryPerformance,
    paymentSplit,
    repeatRate,
    inventory,
  }
}
