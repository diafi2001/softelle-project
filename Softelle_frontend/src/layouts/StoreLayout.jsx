import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import MobileBottomNav from '../components/layout/MobileBottomNav'
import CartDrawer from '../components/cart/CartDrawer'
import SearchOverlay from '../components/search/SearchOverlay'
import ToastHost from '../components/ui/ToastHost'
import { useLanguageStore } from '../store/languageStore'
import { useProductsStore } from '../store/productsStore'
import { useAuthStore } from '../store/authStore'
import {
  usePublicSettingsStore,
  selectSettingsError,
} from '../store/settingsStore'

function StoreLayout() {
  const { pathname, search } = useLocation()
  const language = useLanguageStore((state) => state.language)
  const fetchProducts = useProductsStore((state) => state.fetchProducts)
  const fetchSettings = usePublicSettingsStore((state) => state.fetchSettings)
  const settingsError = usePublicSettingsStore(selectSettingsError)
  const initializeAuth = useAuthStore((state) => state.initialize)

  useEffect(() => {
    fetchProducts()
    fetchSettings()
    initializeAuth()
  }, [fetchProducts, fetchSettings, initializeAuth])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, search])

  useEffect(() => {
    fetch('/api/visits/track', { method: 'POST' }).catch(() => {})
  }, [pathname])

  useEffect(() => {
    const dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.setAttribute('dir', dir)
    document.documentElement.setAttribute('lang', language)
    document.title =
      language === 'ar'
        ? 'سوفتيل — بيجامات وملابس نوم فاخرة'
        : language === 'fr'
          ? 'Softelle — Pyjamas et vêtements de nuit de luxe'
          : 'Softelle — Luxury Sleepwear & Loungewear'
  }, [language])

  return (
    <div className="flex min-h-dvh flex-col">
      {settingsError && (
        <div className="bg-red-50 px-4 py-2 text-center text-xs text-red-700">
          <span>Settings could not be loaded from the server</span>
          <span className="mx-2 opacity-60">·</span>
          <span className="opacity-60">{settingsError}</span>
          <button
            type="button"
            onClick={fetchSettings}
            className="ml-3 font-semibold underline underline-offset-2 hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}
      <Navbar />
      <main className="flex-1 pb-16 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer />
      <SearchOverlay />
      <ToastHost />
    </div>
  )
}

export default StoreLayout
