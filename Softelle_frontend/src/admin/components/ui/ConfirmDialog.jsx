import { AlertTriangle } from 'lucide-react'
import { useAdminTranslation } from '../../i18n/useAdminTranslation'
import Modal from './Modal'
import Button from './Button'

function ConfirmDialog({
  open = false,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = true,
  loading = false,
}) {
  const { t } = useAdminTranslation()

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel ?? t('common.cancel')}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? t('common.saving') : confirmLabel ?? t('common.delete')}
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
          <AlertTriangle size={20} />
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
            {title ?? t('common.confirm')}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            {message ?? t('common.deleteConfirm')}
          </p>
        </div>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
