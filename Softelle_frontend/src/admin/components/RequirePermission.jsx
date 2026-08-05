import { Navigate } from 'react-router-dom'
import {
  useAdminAuthStore,
  selectCurrentAdmin,
  hasPermission,
} from '../stores/adminAuthStore'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { ShieldAlert } from 'lucide-react'

function RequirePermission({ permission, children }) {
  const { t } = useAdminTranslation()
  const admin = useAdminAuthStore(selectCurrentAdmin)

  if (!hasPermission(admin, permission)) {
    if (!admin) return <Navigate to="/admin/login" replace />
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
          <ShieldAlert size={24} />
        </span>
        <p className="mt-4 text-sm font-medium text-zinc-900 dark:text-white">
          {t('common.noAccess')}
        </p>
        <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          {t('common.noAccessDetail')}
        </p>
      </div>
    )
  }

  return children
}

export default RequirePermission
