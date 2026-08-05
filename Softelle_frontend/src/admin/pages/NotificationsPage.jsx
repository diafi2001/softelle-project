import { useMemo, useState } from 'react'
import { BellOff, CheckCheck, Trash2 } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useNotificationsStore } from '../stores/notificationsStore'
import { useAdminToastStore } from '../stores/toastStore'
import { NOTIFICATION_TYPES } from '../constants/statuses'
import { timeAgo } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import Tabs from '../components/ui/Tabs'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

function NotificationsPage() {
  const { t, language } = useAdminTranslation()
  const notifications = useNotificationsStore((state) => state.notifications)
  const markRead = useNotificationsStore((state) => state.markRead)
  const markAllRead = useNotificationsStore((state) => state.markAllRead)
  const remove = useNotificationsStore((state) => state.remove)
  const clearAll = useNotificationsStore((state) => state.clearAll)
  const push = useAdminToastStore((state) => state.push)

  const [tab, setTab] = useState('all')

  const unread = notifications.filter((notification) => !notification.read).length

  const filtered = useMemo(
    () =>
      tab === 'unread'
        ? notifications.filter((notification) => !notification.read)
        : notifications,
    [notifications, tab],
  )

  return (
    <div>
      <PageHeader
        title={t('notifications.title')}
        subtitle={t('notifications.subtitle')}
        actions={
          unread > 0 && (
            <Button variant="outline" onClick={() => {
              markAllRead()
              push(t('notifications.markAllRead'))
            }}>
              <CheckCheck size={16} />
              {t('notifications.markAllRead')}
            </Button>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { key: 'all', label: t('common.all'), count: notifications.length },
            {
              key: 'unread',
              label: t('notifications.unread', { count: '' }).trim(),
              count: unread,
            },
          ]}
          active={tab}
          onChange={setTab}
        />
        {notifications.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearAll()
              push(t('common.delete'))
            }}
            className="justify-self-start text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
          >
            <Trash2 size={15} />
            {t('notifications.clearAll')}
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card">
          <EmptyState
            icon={BellOff}
            title={t('notifications.empty')}
            description={t('notifications.emptyDesc')}
          />
        </div>
      ) : (
        <div className="admin-card divide-y divide-zinc-100 dark:divide-zinc-800">
          {filtered.map((notification) => {
            const meta = NOTIFICATION_TYPES[notification.type] ?? NOTIFICATION_TYPES.system
            return (
              <div
                key={notification.id}
                className={`flex items-start gap-4 p-4 transition-colors ${notification.read ? 'opacity-60' : 'bg-blush/[0.03]'}`}
              >
                <span
                  className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800"
                >
                  <meta.icon size={18} style={{ color: meta.hex }} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-zinc-900 dark:text-white">
                      {notification.title}
                    </p>
                    <Badge tone="zinc">{t(`notifications.${notification.type}`)}</Badge>
                    {!notification.read && (
                      <span className="h-2 w-2 rounded-full bg-blush-dark dark:bg-blush" />
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                    {notification.message}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                    {timeAgo(notification.createdAt, { language })}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {!notification.read && (
                    <button
                      type="button"
                      onClick={() => markRead(notification.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                      aria-label={t('notifications.markRead')}
                    >
                      <CheckCheck size={15} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(notification.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    aria-label={t('notifications.delete')}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default NotificationsPage
