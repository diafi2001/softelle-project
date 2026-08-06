import { NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  ChevronsLeft,
  ExternalLink,
  GalleryVerticalEnd,
  LayoutDashboard,
  LogOut,
  Settings,
  Shirt,
  ShoppingBag,
  Star,
  Tags,
  TicketPercent,
  UserCircle,
  Users,
} from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import {
  useAdminAuthStore,
  selectCurrentAdmin,
  hasPermission,
} from '../stores/adminAuthStore'
import { useAdminUiStore } from '../stores/uiStore'
import { useNotificationsStore } from '../stores/notificationsStore'
import { initials } from '../utils/format'

const NAV_ITEMS = [
  { key: 'dashboard', path: '/admin', icon: LayoutDashboard, permission: 'dashboard' },
  { key: 'orders', path: '/admin/orders', icon: ShoppingBag, permission: 'orders' },
  { key: 'products', path: '/admin/products', icon: Shirt, permission: 'products' },
  { key: 'landingPages', path: '/admin/landing-pages', icon: ExternalLink, permission: 'landing' },
  { key: 'collections', path: '/admin/collections', icon: GalleryVerticalEnd, permission: 'collections' },
  { key: 'categories', path: '/admin/categories', icon: Tags, permission: 'categories' },
  { key: 'customers', path: '/admin/customers', icon: Users, permission: 'customers' },
  { key: 'reviews', path: '/admin/reviews', icon: Star, permission: 'reviews' },
  { key: 'coupons', path: '/admin/coupons', icon: TicketPercent, permission: 'coupons' },
  { key: 'notifications', path: '/admin/notifications', icon: Bell, permission: 'notifications' },
  { key: 'analytics', path: '/admin/analytics', icon: BarChart3, permission: 'analytics' },
  { key: 'settings', path: '/admin/settings', icon: Settings, permission: 'settings' },
  { key: 'profile', path: '/admin/profile', icon: UserCircle, permission: null },
]

export function SidebarContent({ collapsed = false }) {
  const { t } = useAdminTranslation()
  const navigate = useNavigate()
  const toggleSidebar = useAdminUiStore((state) => state.toggleSidebar)
  const admin = useAdminAuthStore(selectCurrentAdmin)
  const logout = useAdminAuthStore((state) => state.logout)
  const unread = useNotificationsStore((state) => state.unreadCount())

  const items = NAV_ITEMS.filter(
    (item) => item.permission === null || hasPermission(admin, item.permission),
  )

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-zinc-100 px-4 dark:border-zinc-800">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-sm font-bold text-white dark:bg-white dark:text-zinc-900">
          S
        </span>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
              Softelle
            </p>
            <p className="truncate text-[11px] text-zinc-400 dark:text-zinc-500">
              {t('nav.admin')}
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3 scrollbar-thin">
        {items.map((item) => (
          <NavLink
            key={item.key}
            to={item.path}
            end={item.path === '/admin'}
            title={collapsed ? t(`nav.${item.key}`) : undefined}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                collapsed ? 'justify-center' : '',
                isActive
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white',
              ].join(' ')
            }
          >
            <span className="relative shrink-0">
              <item.icon size={18} />
              {item.key === 'notifications' && unread > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </span>
            {!collapsed && <span className="truncate">{t(`nav.${item.key}`)}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-zinc-100 p-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => navigate('/admin/profile')}
          className={[
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800',
            collapsed ? 'justify-center' : '',
          ].join(' ')}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush/20 text-xs font-semibold text-blush-dark dark:text-blush">
            {initials(admin?.name)}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-900 dark:text-white">
                {admin?.name}
              </span>
              <span className="block truncate text-[11px] text-zinc-400 dark:text-zinc-500">
                {t(`settings.${admin?.role}`)}
              </span>
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => logout('auth.logout')}
          title={collapsed ? t('nav.logout') : undefined}
          className={[
            'mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400',
            collapsed ? 'justify-center' : '',
          ].join(' ')}
        >
          <LogOut size={18} />
          {!collapsed && <span>{t('nav.logout')}</span>}
        </button>
        <button
          type="button"
          onClick={toggleSidebar}
          title={t('nav.collapseSidebar')}
          className="hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 lg:flex dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
          <ChevronsLeft
            size={18}
            className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
          />
          {!collapsed && <span>{t('nav.collapseSidebar')}</span>}
        </button>
      </div>
    </div>
  )
}

function Sidebar() {
  const collapsed = useAdminUiStore((state) => state.sidebarCollapsed)

  return (
    <aside
      className={[
        'sticky top-0 z-30 h-screen shrink-0 border-r border-zinc-200 bg-white transition-[width] duration-300 dark:border-zinc-800 dark:bg-zinc-900',
        collapsed ? 'w-[72px]' : 'w-64',
      ].join(' ')}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  )
}

export default Sidebar
