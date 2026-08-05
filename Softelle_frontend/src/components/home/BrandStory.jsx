import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import { STORY_IMAGE } from '../../data/products'
import { useTranslation } from '../../hooks/useTranslation'

function BrandStory() {
  const { t } = useTranslation()

  return (
    <section className="bg-ivory-deep/60 py-20 lg:py-28">
      <div className="container-luxe grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-[3rem] bg-blush-soft/50" />
            <img
              src={STORY_IMAGE}
              alt={t('home.storyAlt')}
              loading="lazy"
              className="aspect-[4/5] w-full rounded-[2.5rem] object-cover"
            />
            <div className="absolute -bottom-6 -right-4 rounded-3xl bg-ink px-7 py-6 text-ivory shadow-lift sm:-right-8 rtl:-left-4 rtl:right-auto sm:rtl:-left-8">
              <p className="font-display text-4xl text-blush">Est. 2016</p>
              <p className="mt-1 text-[0.65rem] uppercase tracking-[0.24em] text-ivory/70">
                {t('home.storyCrafted')}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="flex flex-col items-start gap-6">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('home.storyEyebrow')}
            </span>
            <h2 className="text-balance font-display text-4xl leading-tight font-medium text-ink lg:text-5xl">
              {t('home.storyTitleA')}
              <br />
              {t('home.storyTitleB')}
            </h2>
            <p className="max-w-lg text-base font-light leading-relaxed text-ink-soft">
              {t('home.storyP1')}
            </p>
            <p className="max-w-lg text-base font-light leading-relaxed text-muted">
              {t('home.storyP2')}
            </p>
            <Link
              to="/about"
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-ink/25 px-8 py-3.5 text-sm font-medium uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
            >
              {t('home.discover')}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default BrandStory
