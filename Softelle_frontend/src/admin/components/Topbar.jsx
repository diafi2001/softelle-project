import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Check,
  Languages,
  Menu,
  Moon,
  Search,
  Sun,
} from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useAdminUiStore } from '../stores/uiStore'
import { useLanguageStore, LANGUAGES } from '../../store/languageStore'
import { useNotificationsStore } from '../stores/notificationsStore'
import { NOTIFICATION_TYPES } from '../constants/statuses'
import { timeAgo } from '../utils/format'
import {
  useAdminAuthStore,
  selectCurrentAdmin,
} from '../stores/adminAuthStore'
import { initials } from '../utils/format'

function Topbar({ onMenuClick }) {
  const { t, language } = useAdminTranslation()
  const navigate = useNavigate()
  const theme = useAdminUiStore((state) => state.theme)
  const toggleTheme = useAdminUiStore((state) => state.toggleTheme)
  const lang = useLanguageStore((state) => state.language)
  const setLanguage = useLanguageStore((state) => state.setLanguage)
  const notifications = useNotificationsStore((state) => state.notifications)
  const markRead = useNotificationsStore((state) => state.markRead)
  const markAllRead = useNotificationsStore((state) => state.markAllRead)
  const admin = useAdminAuthStore(selectCurrentAdmin)

  const [notifOpen, setNotifOpen] = useState(false)
  const [, setSearchOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const notifRef = useRef(null)
  const langRef = useRef(null)
  const searchRef = useRef(null)

  const unread = notifications.filter((notification) => !notification.read).length

  useEffect(() => {
    const onPointerDown = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false)
      if (langRef.current && !langRef.current.contains(event.target)) setLangOpen(false)
      if (searchRef.current && !searchRef.current.contains(event.target)) setSearchOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  const recent = notifications.slice(0, 6)

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur-md lg:px-6 dark:border-zinc-800 dark:bg-zinc-900/90">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={t('nav.openMenu')}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-800"
      >
        <Menu size={20} />
      </button>

      <div ref={searchRef} className="relative hidden md:block">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
        />
        <input
          type="text"
          onFocus={() => setSearchOpen(true)}
          placeholder={t('common.searchPlaceholder')}
          className="h-10 w-64 rounded-xl border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm outline-none transition-all duration-200 placeholder:text-zinc-400 focus:w-80 focus:border-blush-dark focus:bg-white focus:ring-2 focus:ring-blush/20 dark:border-zinc-800 dark:bg-zinc-950 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-950"
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={t('common.theme')}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div ref={langRef} className="relative">
          <button
            type="button"
            onClick={() => setLangOpen((value) => !value)}
            aria-label={t('common.language')}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <Languages size={18} />
          </button>
          {langOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setLanguage(item.code)
                    setLangOpen(false)
                  }}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-zinc-700 transition-colors hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <span>{item.label}</span>
                  {item.code === lang && <Check size={14} className="text-blush-dark dark:text-blush" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((value) => !value)}
            aria-label={t('common.notifications')}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-red-500">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-[min(24rem,90vw)] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {t('common.notifications')}
                </p>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-medium text-blush-dark hover:underline dark:text-blush"
                  >
                    {t('common.markAllRead')}
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto scrollbar-thin">
                {recent.length === 0 && (
                  <p className="px-4 py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
                    {t('common.nothingYet')}
                  </p>
                )}
                {recent.map((notification) => {
                  const meta = NOTIFICATION_TYPES[notification.type] ?? NOTIFICATION_TYPES.system
                  return (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => {
                        markRead(notification.id)
                        setNotifOpen(false)
                        navigate('/admin/notifications')
                      }}
                      className={[
                        'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60',
                        notification.read ? 'opacity-60' : '',
                      ].join(' ')}
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                        <meta.icon size={15} style={{ color: meta.hex }} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
                          {notification.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-zinc-400 dark:text-zinc-500">
                          {notification.message}
                        </span>
                        <span className="mt-1 block text-[11px] text-zinc-400 dark:text-zinc-600">
                          {timeAgo(notification.createdAt, { language })}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false)
                  navigate('/admin/notifications')
                }}
                className="block w-full border-t border-zinc-100 px-4 py-2.5 text-center text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                {t('common.viewAll')}
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/profile')}
          className="ml-1 flex items-center gap-2.5 rounded-full p-1 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush/20 text-xs font-semibold text-blush-dark dark:text-blush">
            {initials(admin?.name)}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-medium leading-tight text-zinc-900 dark:text-white">
              {admin?.name}
            </span>
            <span className="block text-[11px] leading-tight text-zinc-400 dark:text-zinc-500">
              {t(`settings.${admin?.role}`)}
            </span>
          </span>
        </button>
      </div>
    </header>
  )
}

export default Topbar
