import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import ProductCard from '../ui/ProductCard'
import Reveal from '../ui/Reveal'
import { useTranslation } from '../../hooks/useTranslation'

function ProductShelf({ title, eyebrow, products, viewAllHref }) {
  const { t } = useTranslation()

  if (!products.length) return null

  return (
    <section className="py-16 lg:py-24">
      <div className="container-luxe">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow={eyebrow} title={title} align="left" />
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

        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProductShelf
