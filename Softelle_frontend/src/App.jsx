import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import StoreLayout from './layouts/StoreLayout'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import AccountPage from './pages/AccountPage'
import ShippingPage from './pages/ShippingPage'
import SizeGuidePage from './pages/SizeGuidePage'
import TrackOrderPage from './pages/TrackOrderPage'
import { useTranslation } from './hooks/useTranslation'

const ShopPage = lazy(() => import('./pages/ShopPage'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const LandingPage = lazy(() => import('./pages/LandingPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const WishlistPage = lazy(() => import('./pages/WishlistPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage'),
)

const AdminGuard = lazy(() => import('./admin/components/AdminGuard'))
const RequirePermission = lazy(() =>
  import('./admin/components/RequirePermission'),
)
const AdminLayout = lazy(() => import('./admin/layouts/AdminLayout'))
const AdminLoginPage = lazy(() => import('./admin/pages/AdminLoginPage'))
const DashboardPage = lazy(() => import('./admin/pages/DashboardPage'))
const OrdersPage = lazy(() => import('./admin/pages/OrdersPage'))
const OrderDetailPage = lazy(() => import('./admin/pages/OrderDetailPage'))
const ProductsPage = lazy(() => import('./admin/pages/ProductsPage'))
const CategoriesPage = lazy(() => import('./admin/pages/CategoriesPage'))
const CollectionsPage = lazy(() => import('./admin/pages/CollectionsPage'))
const CustomersPage = lazy(() => import('./admin/pages/CustomersPage'))
const CustomerDetailPage = lazy(() =>
  import('./admin/pages/CustomerDetailPage'),
)
const ReviewsPage = lazy(() => import('./admin/pages/ReviewsPage'))
const CouponsPage = lazy(() => import('./admin/pages/CouponsPage'))
const NotificationsPage = lazy(() =>
  import('./admin/pages/NotificationsPage'),
)
const AnalyticsPage = lazy(() => import('./admin/pages/AnalyticsPage'))
const SettingsPage = lazy(() => import('./admin/pages/SettingsPage'))
const LandingPagesPage = lazy(() =>
  import('./admin/pages/LandingPagesPage'),
)
const ProfilePage = lazy(() => import('./admin/pages/ProfilePage'))
const AdminPlaceholderPage = lazy(() =>
  import('./admin/pages/AdminPlaceholderPage'),
)

const placeholderPaths = [
  'faq',
  'contact',
  'about',
  'privacy',
  'terms',
  'returns',
]

function PageLoader() {
  return (
    <div className="container-luxe flex min-h-[50vh] items-center justify-center">
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-2.5 animate-bounce rounded-full bg-blush-dark"
            style={{ animationDelay: `${dot * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  )
}

function AdminLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-2 animate-bounce rounded-full bg-zinc-400 dark:bg-zinc-600"
            style={{ animationDelay: `${dot * 0.12}s` }}
          />
        ))}
      </div>
    </div>
  )
}

function AdminPage({ children }) {
  return <Suspense fallback={<AdminLoader />}>{children}</Suspense>
}

function App() {
  const { t } = useTranslation()
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="p/:id"
          element={
            <Suspense fallback={<PageLoader />}>
              <LandingPage />
            </Suspense>
          }
        />
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path="shop"
            element={
              <Suspense fallback={<PageLoader />}>
                <ShopPage />
              </Suspense>
            }
          />
          <Route
            path="product/:id"
            element={
              <Suspense fallback={<PageLoader />}>
                <ProductPage />
              </Suspense>
            }
          />
          <Route
            path="cart"
            element={
              <Suspense fallback={<PageLoader />}>
                <CartPage />
              </Suspense>
            }
          />
          <Route
            path="wishlist"
            element={
              <Suspense fallback={<PageLoader />}>
                <WishlistPage />
              </Suspense>
            }
          />
          <Route
            path="checkout"
            element={
              <Suspense fallback={<PageLoader />}>
                <CheckoutPage />
              </Suspense>
            }
          />
          <Route
            path="order-confirmation"
            element={
              <Suspense fallback={<PageLoader />}>
                <OrderConfirmationPage />
              </Suspense>
            }
          />
          <Route path="account" element={<AccountPage />} />
          <Route path="shipping" element={<ShippingPage />} />
          <Route path="size-guide" element={<SizeGuidePage />} />
          <Route path="track-order" element={<TrackOrderPage />} />
          {placeholderPaths.map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <PlaceholderPage
                  title={t(`placeholders.${path}Title`)}
                  description={t(`placeholders.${path}Desc`)}
                />
              }
            />
          ))}
          <Route
            path="*"
            element={<PlaceholderPage notFound />}
          />
        </Route>

        <Route
          path="admin"
          element={
            <AdminPage>
              <AdminGuard />
            </AdminPage>
          }
        >
          <Route
            path="login"
            element={
              <AdminPage>
                <AdminLoginPage />
              </AdminPage>
            }
          />
          <Route
            element={
              <AdminPage>
                <AdminLayout />
              </AdminPage>
            }
          >
            <Route
              index
              element={
                <AdminPage>
                  <RequirePermission permission="dashboard">
                    <DashboardPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route path="orders" element={<AdminPage><OrdersPage /></AdminPage>} />
            <Route
              path="orders/:id"
              element={<AdminPage><OrderDetailPage /></AdminPage>}
            />
            <Route
              path="products"
              element={
                <AdminPage>
                  <RequirePermission permission="products">
                    <ProductsPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="landing-pages"
              element={
                <AdminPage>
                  <RequirePermission permission="landing">
                    <LandingPagesPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="collections"
              element={
                <AdminPage>
                  <RequirePermission permission="collections">
                    <CollectionsPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="categories"
              element={
                <AdminPage>
                  <RequirePermission permission="categories">
                    <CategoriesPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="customers"
              element={
                <AdminPage>
                  <RequirePermission permission="customers">
                    <CustomersPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="customers/:id"
              element={
                <AdminPage>
                  <RequirePermission permission="customers">
                    <CustomerDetailPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="reviews"
              element={
                <AdminPage>
                  <RequirePermission permission="reviews">
                    <ReviewsPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="coupons"
              element={
                <AdminPage>
                  <RequirePermission permission="coupons">
                    <CouponsPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="notifications"
              element={
                <AdminPage>
                  <RequirePermission permission="notifications">
                    <NotificationsPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="analytics"
              element={
                <AdminPage>
                  <RequirePermission permission="analytics">
                    <AnalyticsPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="settings"
              element={
                <AdminPage>
                  <RequirePermission permission="settings">
                    <SettingsPage />
                  </RequirePermission>
                </AdminPage>
              }
            />
            <Route
              path="profile"
              element={
                <AdminPage>
                  <ProfilePage />
                </AdminPage>
              }
            />
            <Route
              path="*"
              element={
                <AdminPage>
                  <AdminPlaceholderPage notFound />
                </AdminPage>
              }
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
