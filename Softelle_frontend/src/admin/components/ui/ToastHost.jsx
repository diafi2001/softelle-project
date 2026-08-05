import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useAdminToastStore } from '../../stores/toastStore'

const ICONS = {
  success: { Icon: CheckCircle2, cls: 'text-emerald-500 dark:text-emerald-400' },
  error: { Icon: XCircle, cls: 'text-red-500 dark:text-red-400' },
  warning: { Icon: AlertCircle, cls: 'text-amber-500 dark:text-amber-400' },
  info: { Icon: Info, cls: 'text-sky-500 dark:text-sky-400' },
}

function ToastHost() {
  const toasts = useAdminToastStore((state) => state.toasts)
  const dismiss = useAdminToastStore((state) => state.dismiss)

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 print:hidden">
      <AnimatePresence>
        {toasts.map((toast) => {
          const meta = ICONS[toast.type] ?? ICONS.info
          return (
            <motion.div
              key={toast.id}
              role="status"
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
              initial={{ opacity: 0, x: 24, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <meta.Icon size={18} className={`mt-0.5 shrink-0 ${meta.cls}`} />
              <p className="flex-1 text-sm text-zinc-700 dark:text-zinc-200">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss"
                className="shrink-0 text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X size={15} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

export default ToastHost
