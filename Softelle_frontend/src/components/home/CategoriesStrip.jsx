import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import { CATEGORIES } from '../../data/products'
import { useTranslation } from '../../hooks/useTranslation'

const KEY_MAP = {
  sleepwear: { name: 'home.catSleep', description: 'home.catSleepDesc' },
  robes: { name: 'home.catRobes', description: 'home.catRobesDesc' },
  loungewear: { name: 'home.catLounge', description: 'home.catLoungeDesc' },
  pajamas: { name: 'home.catPajamas', description: 'home.catPajamasDesc' },
}

function CategoriesStrip() {
  const { t } = useTranslation()

  return (
    <section className="bg-ivory-deep/60 py-20 lg:py-28">
      <div className="container-luxe">
        <SectionHeading
          eyebrow={t('home.catsEyebrow')}
          title={t('home.catsTitle')}
          description={t('home.catsDesc')}
        />

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {CATEGORIES.map((category, index) => {
            const keys = KEY_MAP[category.id] ?? KEY_MAP.sleepwear
            return (
              <Reveal key={category.id} delay={index * 0.08}>
                <Link
                  to={category.href}
                  className="group block overflow-hidden rounded-[1.75rem] bg-ivory-deep"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={category.image}
                      alt={t(keys.name)}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent opacity-80" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <h3 className="font-display text-xl text-ivory sm:text-2xl">
                        {t(keys.name)}
                      </h3>
                      <p className="mt-0.5 text-xs font-light text-ivory/75">
                        {t(keys.description)}
                      </p>
                    </div>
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

export default CategoriesStrip
