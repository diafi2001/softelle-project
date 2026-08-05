import { useId } from 'react'

function Field({
  label,
  error,
  as: Tag = 'input',
  className = '',
  children,
  ...props
}) {
  const id = useId()
  const base =
    'h-12 w-full rounded-2xl border bg-white px-4 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted focus:border-blush-dark'
  const border = error ? 'border-blush-dark' : 'border-ink/15'

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink"
      >
        {label}
      </label>
      {Tag === 'select' ? (
        <div className="relative">
          <select id={id} className={`${base} ${border} appearance-none pr-10 ${className}`} {...props}>
            {children}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true">
              <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      ) : (
        <input id={id} className={`${base} ${border} ${className}`} {...props} />
      )}
      {error && <p className="text-xs font-light text-blush-dark">{error}</p>}
    </div>
  )
}

export default Field
