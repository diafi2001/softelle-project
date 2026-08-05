import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, SearchX } from 'lucide-react'
import ProductCard from '../components/ui/ProductCard'
import FilterSidebar from '../components/shop/FilterSidebar'
import ShopToolbar from '../components/shop/ShopToolbar'
import SkeletonCard from '../components/shop/SkeletonCard'
import { useProductsStore } from '../store/productsStore'
import { colorName } from '../constants/colors'
import { useTranslation } from '../hooks/useTranslation'

const CATEGORY_ALIASES = {
  silk: ['sleepwear'],
  satin: ['sleepwear', 'robes', 'pajamas'],
  everyday: ['loungewear'],
}

const QUICK_FILTER_KEYS = {
  all: 'shop.all',
  new: 'shop.newIn',
  best: 'shop.bestSellers',
  sale: 'shop.sale',
}

function splitParam(searchParams, key) {
  const raw = searchParams.get(key)
  if (!raw) return []
  return raw.split(',').filter(Boolean)
}

function matchesPrice(product, range) {
  const price = product.price
  switch (range) {
    case 'under-15000':
      return price < 15000
    case '15000-25000':
      return price >= 15000 && price <= 25000
    case '25000-30000':
      return price > 25000 && price <= 30000
    case 'over-30000':
      return price > 30000
    default:
      return false
  }
}

function applySort(products, sort) {
  const list = [...products]
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price)
    case 'name-asc':
      return list.sort((a, b) => a.name.localeCompare(b.name))
    case 'newest':
      return list.reverse()
    default:
      return list
  }
}

function ShopPage() {
  const { t, dir } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const storeProducts = useProductsStore((state) => state.products)
  const storeLoading = useProductsStore((state) => state.loading)

  const filter = searchParams.get('filter') ?? 'all'
  const sort = searchParams.get('sort') ?? 'featured'

  const rawCategories = splitParam(searchParams, 'category')
  const categories = rawCategories.flatMap(
    (value) => CATEGORY_ALIASES[value] ?? [value],
  )

  const filters = {
    category: categories,
    price: splitParam(searchParams, 'price'),
    sizes: splitParam(searchParams, 'sizes'),
    colors: splitParam(searchParams, 'colors'),
  }

  const colorOptions = useMemo(() => {
    const seen = new Map()
    storeProducts.forEach((product) => {
      product.colors.forEach((hex) => {
        if (!seen.has(hex)) {
          seen.set(hex, {
            value: hex,
            label: product.colorNames?.[hex] || colorName(hex),
          })
        }
      })
    })
    return [...seen.values()]
  }, [storeProducts])

  useEffect(() => {
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(timer)
  }, [searchParams])

  const updateFilters = (next) => {
    const params = new URLSearchParams(searchParams)
    const setArray = (key, values) => {
      if (values.length) params.set(key, values.join(','))
      else params.delete(key)
    }
    setArray('category', next.category)
    setArray('price', next.price)
    setArray('sizes', next.sizes)
    setArray('colors', next.colors)
    setSearchParams(params, { replace: true })
  }

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams)
    params.delete('category')
    params.delete('price')
    params.delete('sizes')
    params.delete('colors')
    setSearchParams(params, { replace: true })
  }

  const setQuickFilter = (value) => {
    const params = new URLSearchParams(searchParams)
    if (value === 'all') params.delete('filter')
    else params.set('filter', value)
    setSearchParams(params, { replace: true })
  }

  const activeCount =
    filters.category.length +
    filters.price.length +
    filters.sizes.length +
    filters.colors.length

  let products = storeProducts

  if (filter === 'new') {
    products = products.filter((p) => p.badge === 'New')
  } else if (filter === 'best') {
    products = products.filter((p) =>
      ['Best Seller', 'Trending'].includes(p.badge),
    )
  } else if (filter === 'sale') {
    products = products.filter((p) => p.oldPrice != null)
  }

  if (filters.category.length) {
    products = products.filter((p) =>
      filters.category.includes(p.category.toLowerCase()),
    )
  }
  if (filters.price.length) {
    products = products.filter((p) =>
      filters.price.some((range) => matchesPrice(p, range)),
    )
  }
  if (filters.sizes.length) {
    products = products.filter((p) =>
      p.sizes.some((size) => filters.sizes.includes(size)),
    )
  }
  if (filters.colors.length) {
    products = products.filter((p) =>
      p.colors.some((color) => filters.colors.includes(color)),
    )
  }

  products = applySort(products, sort)

  const filtersProps = {
    filters,
    onChange: updateFilters,
    onClear: clearFilters,
    activeCount,
    colorOptions,
  }

  return (
    <div className="bg-ivory">
      <header className="border-b border-ink/5 bg-ivory-deep/70">
        <div className="container-luxe flex flex-col gap-5 py-12 lg:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-light text-muted"
          >
            <Link to="/" className="transition-colors hover:text-ink">
              {t('shop.home')}
            </Link>
            <ChevronRight size={13} className="rtl:rotate-180" />
            <span className="text-ink">{t('common.shop')}</span>
          </nav>
          <div>
            <h1 className="font-display text-4xl font-medium text-ink sm:text-5xl">
              {t('shop.title')}
            </h1>
            <p className="mt-3 max-w-xl text-base font-light text-muted">
              {t('shop.desc')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(QUICK_FILTER_KEYS).map(([value, key]) => (
              <button
                key={value}
                type="button"
                onClick={() => setQuickFilter(value)}
                aria-pressed={filter === value}
                className={`rounded-full border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-all duration-300 ${
                  filter === value
                    ? 'border-ink bg-ink text-ivory'
                    : 'border-ink/15 bg-white text-ink-soft hover:border-ink/40'
                }`}
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="container-luxe py-10 lg:py-14">
        <div className="flex gap-10">
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="sticky top-28">
              <FilterSidebar {...filtersProps} />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <ShopToolbar
              count={products.length}
              sort={sort}
              onSortChange={(value) =>
                setSearchParams(
                  (prev) => {
                    const params = new URLSearchParams(prev)
                    params.set('sort', value)
                    return params
                  },
                  { replace: true },
                )
              }
              onOpenFilters={() => setDrawerOpen(true)}
              activeCount={activeCount}
            />

            {loading || storeLoading ? (
              <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="mt-10 flex flex-col items-center gap-5 rounded-[2rem] border border-dashed border-ink/15 bg-white py-24 text-center">
                <div className="grid size-16 place-items-center rounded-full bg-ivory-deep text-muted">
                  <SearchX size={26} />
                </div>
                <div>
                  <h2 className="font-display text-2xl text-ink">
                    {t('shop.noPieces')}
                  </h2>
                  <p className="mt-2 max-w-sm text-sm font-light text-muted">
                    {t('shop.noPiecesDesc')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-full bg-ink px-8 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
                >
                  {t('shop.clearFilters')}
                </button>
              </div>
            ) : (
              <motion.div
                key={searchParams.toString()}
                className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4"
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
              >
                {products.map((product) => (
                  <motion.div
                    key={product.id}
                    variants={{
                      hidden: { opacity: 0, y: 18 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                      },
                    }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              className={`fixed inset-y-0 z-50 w-80 max-w-[85vw] overflow-y-auto bg-ivory p-6 lg:hidden ${
                dir === 'rtl' ? 'right-0' : 'left-0'
              }`}
              initial={{ x: dir === 'rtl' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: dir === 'rtl' ? '100%' : '-100%' }}
              transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <FilterSidebar
                {...filtersProps}
                isDrawer
                onClose={() => setDrawerOpen(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ShopPage
