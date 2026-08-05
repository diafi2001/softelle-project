import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import ProductCard from '../ui/ProductCard'
import Reveal from '../ui/Reveal'
import { useTranslation } from '../../hooks/useTranslation'

function ProductRail({ eyebrow, title, description, products, viewAllHref }) {
  const { t } = useTranslation()

  return (
    <section className="py-16 lg:py-24">
      <div className="container-luxe">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            align="left"
          />
          <Reveal className="shrink-0">
            <Link
              to={viewAllHref}
              className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:text-blush-dark"
            >
              {t('common.viewAll')}
              <ArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              />
            </Link>
          </Reveal>
        </div>
      </div>

      <Reveal className="container-luxe mt-10">
        <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-12">
          {products.map((product) => (
            <div
              key={product.id}
              className="w-64 shrink-0 snap-start lg:w-auto"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

export default ProductRail
