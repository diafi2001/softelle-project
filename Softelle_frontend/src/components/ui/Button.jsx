import { Link } from 'react-router-dom'

const VARIANTS = {
  primary:
    'bg-ink text-ivory hover:bg-blush-dark hover:text-white',
  light:
    'bg-ivory text-ink hover:bg-white border border-ink/15',
  outline:
    'border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-ivory',
  ghost: 'text-ink underline-offset-4 hover:underline',
}

const SIZES = {
  sm: 'px-5 py-2.5 text-xs',
  md: 'px-7 py-3.5 text-sm',
  lg: 'px-9 py-4 text-sm',
}

function Button({
  as: Component = Link,
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const target = to ?? href
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-full font-medium uppercase tracking-[0.14em] transition-all duration-300 ease-luxe focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush-dark',
    VARIANTS[variant],
    SIZES[size],
    className,
  ].join(' ')

  if (target) {
    return (
      <Component to={target} className={classes} {...props}>
        {children}
      </Component>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}

export default Button
