import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAdminTranslation } from '../../i18n/useAdminTranslation'

function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  backTo,
  backLabel,
  className = '',
}) {
  const { t } = useAdminTranslation()
  const navigate = useNavigate()

  return (
    <div className={['mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between', className].join(' ')}>
      <div className="min-w-0">
        {backTo && (
          <button
            type="button"
            onClick={() => navigate(backTo)}
            className="mb-3 inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
          >
            <ChevronLeft size={16} />
            {backLabel ?? t('common.back')}
          </button>
        )}
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blush-dark dark:text-blush">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  )
}

export default PageHeader
