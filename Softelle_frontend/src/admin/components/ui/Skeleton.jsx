function Skeleton({ className = '', circle = false }) {
  return (
    <div
      className={[
        'animate-pulse rounded-md bg-zinc-200/70 dark:bg-zinc-800',
        circle ? 'rounded-full' : '',
        className,
      ].join(' ')}
    />
  )
}

export default Skeleton
