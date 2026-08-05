import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

const TONES = {
  zinc: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  blue: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
  green: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  red: 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300',
  violet: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
  teal: 'bg-teal-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300',
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'zinc',
  delta,
  deltaLabel,
  onClick,
}) {
  const isUp = delta >= 0
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'admin-card group p-5 text-left transition-all duration-200',
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md' : '',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            {value}
          </p>
          {delta !== undefined && (
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span
                className={[
                  'inline-flex items-center gap-0.5 font-medium',
                  isUp
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400',
                ].join(' ')}
              >
                {isUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                {Math.abs(delta)}%
              </span>
              {deltaLabel && (
                <span className="text-zinc-400 dark:text-zinc-500">{deltaLabel}</span>
              )}
            </div>
          )}
        </div>
        {Icon && (
          <span
            className={[
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
              TONES[tone] ?? TONES.zinc,
            ].join(' ')}
          >
            <Icon size={20} />
          </span>
        )}
      </div>
      {hint && (
        <p className="mt-3 truncate text-xs text-zinc-400 dark:text-zinc-500">{hint}</p>
      )}
    </button>
  )
}

export default StatCard
