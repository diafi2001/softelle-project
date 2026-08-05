import { useParams } from 'react-router-dom'
import { Hammer } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import PageHeader from '../components/ui/PageHeader'

function AdminPlaceholderPage({ title, description }) {
  const { id } = useParams()
  const { t } = useAdminTranslation()
  const resolvedTitle = title ?? t('nav.dashboard')
  const resolvedDescription =
    description ?? `${t('common.nothingYet')}${id ? ` · ${id}` : ''}`

  return (
    <div>
      <PageHeader title={resolvedTitle} />
      <div className="admin-card flex flex-col items-center justify-center py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
          <Hammer size={24} />
        </span>
        <p className="mt-4 text-sm font-medium text-zinc-900 dark:text-white">
          {resolvedTitle}
        </p>
        <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          {resolvedDescription}
        </p>
      </div>
    </div>
  )
}

export default AdminPlaceholderPage
