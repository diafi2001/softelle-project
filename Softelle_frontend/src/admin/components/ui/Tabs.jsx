function Tabs({ items = [], active, onChange, className = '' }) {
  return (
    <div
      className={[
        'flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-white p-1 scrollbar-thin dark:border-zinc-800 dark:bg-zinc-900',
        className,
      ].join(' ')}
      role="tablist"
    >
      {items.map((item) => {
        const isActive = item.key === active
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(item.key)}
            className={[
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
            ].join(' ')}
          >
            {item.icon && <item.icon size={15} />}
            {item.label}
            {item.count !== undefined && (
              <span
                className={[
                  'rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                  isActive
                    ? 'bg-white/20 text-white dark:bg-zinc-900/15 dark:text-zinc-900'
                    : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
                ].join(' ')}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
