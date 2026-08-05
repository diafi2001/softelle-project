import { useState } from 'react'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import { useTranslation } from '../../hooks/useTranslation'

function Newsletter() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (email.trim()) setDone(true)
  }

  return (
    <section className="py-20 lg:py-24">
      <div className="container-luxe">
        <Reveal>
          <div className="rounded-[2.5rem] bg-sand px-8 py-14 text-center sm:px-14 lg:px-20">
            <SectionHeading
              eyebrow={t('home.newsEyebrow')}
              title={t('home.newsTitle')}
              description={t('home.newsDesc')}
            />

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-9 flex max-w-xl flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('home.emailPlaceholder')}
                className="h-14 flex-1 rounded-full border border-ink/15 bg-white px-6 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted focus:border-blush-dark"
              />
              <button
                type="submit"
                className="h-14 rounded-full bg-ink px-9 text-xs font-medium uppercase tracking-[0.18em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
              >
                {t('home.subscribe')}
              </button>
            </form>

            {done && (
              <p className="mt-5 text-sm font-light text-blush-dark">
                {t('home.newsSuccess')}
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default Newsletter
