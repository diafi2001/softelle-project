import { useAdminTranslation } from '../../i18n/useAdminTranslation'

function StatusBadge({ status, map, label, size = 'md', className = '' }) {
  const { t } = useAdminTranslation()
  const meta = map?.[status]
  const Icon = meta?.Icon
  const resolvedLabel = label ?? t(`statuses.${status}`)
  const badgeClass =
    meta?.badge ??
    'bg-zinc-100 text-zinc-700 ring-zinc-200 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-500/30'

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        badgeClass,
        className,
      ].join(' ')}
    >
      {Icon && <Icon size={size === 'sm' ? 11 : 12} />}
      {resolvedLabel}
    </span>
  )
}

export default StatusBadge
