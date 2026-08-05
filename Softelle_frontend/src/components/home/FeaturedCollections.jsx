import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import { COLLECTIONS } from '../../data/products'
import { useTranslation } from '../../hooks/useTranslation'

const KEY_MAP = {
  silk: { title: 'home.colSilk', tagline: 'home.colSilkTag' },
  satin: { title: 'home.colSatin', tagline: 'home.colSatinTag' },
  everyday: { title: 'home.colEveryday', tagline: 'home.colEverydayTag' },
}

function FeaturedCollections() {
  const { t } = useTranslation()

  return (
    <section className="py-20 lg:py-28">
      <div className="container-luxe">
        <SectionHeading
          eyebrow={t('home.collectionsEyebrow')}
          title={t('home.collectionsTitle')}
          description={t('home.collectionsDesc')}
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {COLLECTIONS.map((collection, index) => {
            const keys = KEY_MAP[collection.id] ?? KEY_MAP.silk
            return (
              <Reveal key={collection.id} delay={index * 0.12}>
                <Link
                  to={collection.href}
                  className="group relative block overflow-hidden rounded-[2rem] bg-ivory-deep"
                >
                  <img
                    src={collection.image}
                    alt={t(keys.title)}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-7">
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.24em] text-ivory/70">
                        {t(keys.tagline)}
                      </p>
                      <h3 className="mt-1 font-display text-3xl text-ivory">
                        {t(keys.title)}
                      </h3>
                    </div>
                    <span className="grid size-12 place-items-center rounded-full bg-ivory/90 text-ink transition-all duration-300 group-hover:bg-blush group-hover:text-white">
                      <ArrowUpRight size={20} className="rtl:rotate-90" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default FeaturedCollections
