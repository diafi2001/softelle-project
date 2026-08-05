import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X, TrendingUp } from 'lucide-react'
import { PRODUCTS } from '../../data/products'
import { colorName } from '../../constants/colors'
import { useUiStore } from '../../store/uiStore'
import { useProductsStore } from '../../store/productsStore'
import { useTranslation } from '../../hooks/useTranslation'
import { formatMoney } from '../../utils/money'

const CATEGORY_KEYS = {
  Sleepwear: 'home.catSleep',
  Pajamas: 'home.catPajamas',
  Robes: 'home.catRobes',
  Loungewear: 'home.catLounge',
}

const TRENDING = ['Milan Silk Slip Dress', 'Eterna Silk Robe', 'Rosé Satin Pajama Set', 'Monaco Silk Kimono']

function normalize(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function SearchOverlay() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const open = useUiStore((state) => state.searchOpen)
  const closeSearch = useUiStore((state) => state.closeSearch)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const storeProducts = useProductsStore((state) => state.products)

  const searchPool = storeProducts.length > 0 ? storeProducts : PRODUCTS

  useEffect(() => {
    if (!open) return
    setQuery('')
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50)
    const onKey = (event) => {
      if (event.key === 'Escape') closeSearch()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, closeSearch])

  const results = useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return []
    return searchPool.filter((product) => {
      const name = normalize(product.name)
      const category = normalize(t(CATEGORY_KEYS[product.category] ?? product.category))
      const colors = product.colors
        .map((color) => normalize(t(`colors.${colorName(color)}`)))
        .join(' ')
      return name.includes(q) || category.includes(q) || colors.includes(q)
    })
  }, [query, t, searchPool])

  const goToProduct = (id) => {
    closeSearch()
    navigate(`/product/${id}`)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeSearch}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('search.title')}
            className="mt-16 w-full max-w-2xl px-4 sm:mt-24"
            initial={{ y: -24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -16, opacity: 0, scale: 0.98 }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="overflow-hidden rounded-[1.75rem] border border-ink/8 bg-ivory shadow-lift">
              <div className="flex items-center gap-3 border-b border-ink/8 px-5 py-4">
                <Search size={20} className="shrink-0 text-blush-dark" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('search.placeholder')}
                  aria-label={t('search.placeholder')}
                  className="h-12 w-full bg-transparent text-base text-ink outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  aria-label={t('search.close')}
                  onClick={closeSearch}
                  className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-ivory-deep hover:text-ink"
                >
                  <X size={19} />
                </button>
              </div>

              {query.trim() === '' ? (
                <div className="px-6 py-8">
                  <p className="flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-muted">
                    <TrendingUp size={14} />
                    {t('search.popular')}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2.5">
                    {TRENDING.map((name) => (
                      <li key={name}>
                        <button
                          type="button"
                          onClick={() => setQuery(name)}
                          className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-light text-ink transition-colors duration-300 hover:border-blush-dark hover:text-blush-dark"
                        >
                          {name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : results.length === 0 ? (
                <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
                  <div className="grid size-14 place-items-center rounded-full bg-ivory-deep text-muted">
                    <Search size={24} />
                  </div>
                  <div>
                    <p className="font-display text-lg text-ink">
                      {t('search.noResults', { query })}
                    </p>
                    <p className="mt-1 text-sm font-light text-muted">
                      {t('search.noResultsDesc')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeSearch}
                    className="rounded-full bg-ink px-7 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
                  >
                    {t('search.explore')}
                  </button>
                </div>
              ) : (
                <div className="max-h-[55vh] overflow-y-auto p-3">
                  <p className="px-3 pt-2 pb-1 text-xs font-light text-muted">
                    {t('search.found', { count: results.length })}
                  </p>
                  <ul className="flex flex-col">
                    {results.map((product) => (
                      <li key={product.id}>
                        <button
                          type="button"
                          onClick={() => goToProduct(product.id)}
                          className={`flex w-full items-center gap-4 rounded-2xl p-3 text-left transition-colors duration-200 hover:bg-ivory-deep rtl:text-right`}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-20 w-16 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[0.6rem] font-medium uppercase tracking-[0.18em] text-muted">
                              {t(CATEGORY_KEYS[product.category] ?? product.category)}
                            </span>
                            <p className="truncate font-display text-base text-ink">
                              {product.name}
                            </p>
                            <div className="mt-0.5 flex items-baseline gap-2">
                              <span className="text-sm font-medium text-ink">
                                {formatMoney(product.price)}
                              </span>
                              {product.oldPrice && (
                                <span className="text-xs text-muted line-through">
                                  {formatMoney(product.oldPrice)}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default SearchOverlay
