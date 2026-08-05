import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import { INSTAGRAM_POSTS } from '../../data/products'
import { useTranslation } from '../../hooks/useTranslation'

function InstagramGallery() {
  const { t } = useTranslation()

  return (
    <section className="py-20 lg:py-28">
      <div className="container-luxe">
        <SectionHeading
          eyebrow={t('home.igEyebrow')}
          title={t('home.igTitle')}
          description={t('home.igDesc')}
        />

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 lg:gap-5">
          {INSTAGRAM_POSTS.map((post, index) => (
            <Reveal key={post} delay={index * 0.06}>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label={t('home.igViewAlt')}
                className="group relative block overflow-hidden rounded-[1.5rem] bg-ivory-deep"
              >
                <img
                  src={post}
                  alt={t('home.igAlt')}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-108"
                />
                <div className="absolute inset-0 grid place-items-center bg-ink/0 transition-colors duration-300 group-hover:bg-ink/25">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="1.6"
                    className="scale-50 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="white" />
                  </svg>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default InstagramGallery
