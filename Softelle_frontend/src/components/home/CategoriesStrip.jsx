import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import { useCategoriesStore } from '../../store/categoriesStore'
import { useTranslation } from '../../hooks/useTranslation'

function CategoriesStrip() {
  const { t } = useTranslation()
  const categories = useCategoriesStore((state) => state.categories)
  const fetchCategories = useCategoriesStore((state) => state.fetchCategories)

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return (
    <section className="bg-ivory-deep/60 py-20 lg:py-28">
      <div className="container-luxe">
        <SectionHeading
          eyebrow={t('home.catsEyebrow')}
          title={t('home.catsTitle')}
          description={t('home.catsDesc')}
        />

        <div className="mt-12 flex flex-wrap justify-center gap-4 lg:gap-6">
          {categories.map((category, index) => (
            <Reveal
              key={category.id}
              delay={index * 0.08}
              className="w-[calc((100%-1rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
            >
              <Link
                to={category.href}
                className="group block overflow-hidden rounded-[1.75rem] bg-ivory-deep"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent opacity-80" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-xl text-ivory sm:text-2xl">
                      {category.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-light text-ivory/75">
                      {category.description || category.name}
                    </p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoriesStrip
