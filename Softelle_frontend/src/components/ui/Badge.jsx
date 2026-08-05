function Badge({ children, tone = 'ink' }) {
  const tones = {
    ink: 'bg-ink/85 text-ivory',
    blush: 'bg-blush/90 text-white',
    gold: 'bg-gold text-ivory',
    sale: 'bg-blush-dark text-white',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.18em] ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export default Badge
