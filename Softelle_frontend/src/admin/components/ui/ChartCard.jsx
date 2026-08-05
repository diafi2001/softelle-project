function ChartCard({ title, subtitle, action, children, className = '', footer }) {
  return (
    <div className={['admin-card flex flex-col p-5', className].join(' ')}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="min-h-0 flex-1">{children}</div>
      {footer && (
        <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          {footer}
        </div>
      )}
    </div>
  )
}

export default ChartCard
