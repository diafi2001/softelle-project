import { Link } from 'react-router-dom'
import { useTranslation } from '../hooks/useTranslation'

function PlaceholderPage({ title, description, notFound = false }) {
  const { t } = useTranslation()
  const heading = notFound ? t('placeholders.notFoundTitle') : title
  const body = notFound ? t('placeholders.notFoundDesc') : description
  return (
    <section className="container-luxe flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
      <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
        Softelle
      </span>
      <h1 className="font-display text-4xl font-medium text-ink sm:text-5xl">
        {heading}
      </h1>
      <p className="max-w-md text-base font-light leading-relaxed text-muted">
        {body}
      </p>
      <Link
        to="/"
        className="mt-2 rounded-full bg-ink px-8 py-3.5 text-sm font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
      >
        {t('placeholders.backHome')}
      </Link>
    </section>
  )
}

export default PlaceholderPage
