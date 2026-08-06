import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import Sidebar, { SidebarContent } from '../components/Sidebar'
import Topbar from '../components/Topbar'
import ToastHost from '../components/ui/ToastHost'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useProductsStore } from '../stores/productsStore'
import { useOrdersStore } from '../stores/ordersStore'
import { useCategoriesStore } from '../stores/categoriesStore'
import { useCollectionsStore } from '../stores/collectionsStore'
import { useCustomersStore } from '../stores/customersStore'
import { useReviewsStore } from '../stores/reviewsStore'
import { useNotificationsStore } from '../stores/notificationsStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useCouponsStore } from '../stores/couponsStore'

function MobileSidebar({ open, onClose }) {
  const { t } = useAdminTranslation()

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            className="absolute inset-0 bg-zinc-950/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="absolute inset-y-0 left-0 w-72 bg-white dark:bg-zinc-900"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X size={16} />
            </button>
            <SidebarContent collapsed={false} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const fetchProducts = useProductsStore((state) => state.fetchProducts)
  const fetchOrders = useOrdersStore((state) => state.fetchOrders)
  const fetchCategories = useCategoriesStore((state) => state.fetchCategories)
  const fetchCollections = useCollectionsStore((state) => state.fetchCollections)
  const fetchCustomers = useCustomersStore((state) => state.fetchCustomers)
  const fetchReviews = useReviewsStore((state) => state.fetchReviews)
  const fetchNotifications = useNotificationsStore((state) => state.fetchNotifications)
  const fetchSettings = useSettingsStore((state) => state.fetchSettings)
  const fetchCoupons = useCouponsStore((state) => state.fetchCoupons)

  useEffect(() => {
    fetchProducts()
    fetchOrders()
    fetchCategories()
    fetchCollections()
    fetchCustomers()
    fetchReviews()
    fetchNotifications()
    fetchSettings()
    fetchCoupons()
  }, [
    fetchProducts,
    fetchOrders,
    fetchCategories,
    fetchCollections,
    fetchCustomers,
    fetchReviews,
    fetchNotifications,
    fetchSettings,
    fetchCoupons,
  ])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      <ToastHost />
    </div>
  )
}

export default AdminLayout
