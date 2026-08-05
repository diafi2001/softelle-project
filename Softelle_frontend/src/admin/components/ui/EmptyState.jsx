import { Inbox } from 'lucide-react'
import { useAdminTranslation } from '../../i18n/useAdminTranslation'

function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  compact = false,
  className = '',
}) {
  const { t } = useAdminTranslation()

  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center',
        compact ? 'py-10' : 'py-20',
        className,
      ].join(' ')}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
        <Icon size={24} />
      </span>
      <p className="mt-4 text-sm font-medium text-zinc-900 dark:text-white">
        {title ?? t('common.nothingYet')}
      </p>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState
