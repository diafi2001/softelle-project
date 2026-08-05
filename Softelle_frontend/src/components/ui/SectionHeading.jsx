import Reveal from './Reveal'

function SectionHeading({ eyebrow, title, description, align = 'center' }) {
  const alignment =
    align === 'left' ? 'items-start text-left' : 'items-center text-center'

  return (
    <Reveal>
      <div className={`flex flex-col gap-4 ${alignment}`}>
        {eyebrow && (
          <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
            {eyebrow}
          </span>
        )}
        <h2 className="text-balance text-3xl leading-tight font-medium text-ink sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description && (
          <p className="max-w-xl text-base font-light leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
    </Reveal>
  )
}

export default SectionHeading
