import { useEffect } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { COLOR_OPTIONS } from '../../constants/colors'
import { useCategoriesStore } from '../../store/categoriesStore'
import { useTranslation } from '../../hooks/useTranslation'

const PRICE_KEYS = {
  'under-15000': 'shop.priceUnder15000',
  '15000-25000': 'shop.price15000_25000',
  '25000-30000': 'shop.price25000_30000',
  'over-30000': 'shop.priceOver30000',
}

function FilterGroup({ title, children }) {
  return (
    <fieldset className="border-b border-ink/8 py-6 first:pt-0 last:border-none">
      <legend className="mb-4 text-xs font-medium uppercase tracking-[0.22em] text-ink">
        {title}
      </legend>
      <div className="flex flex-col gap-3">{children}</div>
    </fieldset>
  )
}

function Checkbox({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-light text-ink-soft transition-colors hover:text-ink">
      <span
        className={`grid size-5 place-items-center rounded-md border transition-all duration-200 ${
          checked
            ? 'border-blush-dark bg-blush-dark'
            : 'border-ink/20 bg-white'
        }`}
      >
        {checked && (
          <svg width="11" height="9" viewBox="0 0 11 9" fill="none" aria-hidden="true">
            <path
              d="M1 4.5L4 7.5L10 1.5"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={onChange}
      />
      {label}
    </label>
  )
}

function FilterSidebar({
  filters,
  onChange,
  onClear,
  onClose,
  activeCount,
  isDrawer = false,
  colorOptions = COLOR_OPTIONS,
}) {
  const { t } = useTranslation()
  const storeCategories = useCategoriesStore((state) => state.categories)
  const fetchCategories = useCategoriesStore((state) => state.fetchCategories)

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const categoryOptions =
    storeCategories.length > 0
      ? storeCategories
      : [
          { slug: 'sleepwear', name: 'Sleepwear' },
          { slug: 'pajamas', name: 'Pajamas' },
          { slug: 'robes', name: 'Robes' },
          { slug: 'loungewear', name: 'Loungewear' },
        ]

  const toggleIn = (key, value) => {
    const current = filters[key]
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]
    onChange({ ...filters, [key]: next })
  }

  const toggleColor = (value) => {
    const current = filters.colors
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]
    onChange({ ...filters, colors: next })
  }

  return (
    <div className={isDrawer ? 'flex h-full flex-col' : ''}>
      {isDrawer && (
        <div className="mb-6 flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-ink">
            <SlidersHorizontal size={16} /> {t('shop.filters')}
          </span>
          <button
            type="button"
            aria-label={t('nav.closeMenu')}
            onClick={onClose}
            className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory-deep"
          >
            <X size={20} />
          </button>
        </div>
      )}

      <div className={isDrawer ? 'flex-1' : ''}>
        <FilterGroup title={t('shop.category')}>
          {categoryOptions.map((category) => (
            <Checkbox
              key={category.slug}
              label={category.name}
              checked={filters.category.includes(category.slug)}
              onChange={() => toggleIn('category', category.slug)}
            />
          ))}
        </FilterGroup>

        <FilterGroup title={t('shop.price')}>
          {Object.entries(PRICE_KEYS).map(([value, key]) => (
            <Checkbox
              key={value}
              label={t(key)}
              checked={filters.price.includes(value)}
              onChange={() => toggleIn('price', value)}
            />
          ))}
        </FilterGroup>

        <FilterGroup title={t('shop.size')}>
          <div className="flex flex-wrap gap-2">
            {['XS', 'S', 'M', 'L', 'XL'].map((size) => {
              const active = filters.sizes.includes(size)
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleIn('sizes', size)}
                  className={`grid h-11 w-11 place-items-center rounded-full border text-sm transition-all duration-200 ${
                    active
                      ? 'border-ink bg-ink text-ivory'
                      : 'border-ink/20 bg-white text-ink-soft hover:border-ink/50'
                  }`}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </FilterGroup>

        <FilterGroup title={t('shop.color')}>
          <div className="flex flex-wrap gap-3">
            {colorOptions.map((option) => {
              const active = filters.colors.includes(option.value)
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-label={option.label}
                  title={option.label}
                  aria-pressed={active}
                  onClick={() => toggleColor(option.value)}
                  className={`relative grid size-9 place-items-center rounded-full transition-transform duration-200 hover:scale-110 ${
                    active ? 'ring-2 ring-offset-2 ring-blush-dark' : ''
                  }`}
                >
                  <span
                    className="block size-8 rounded-full border border-ink/10"
                    style={{ backgroundColor: option.value }}
                  />
                  {active && (
                    <span className="absolute text-white drop-shadow">
                      <svg width="12" height="9" viewBox="0 0 11 9" fill="none" aria-hidden="true">
                        <path
                          d="M1 4.5L4 7.5L10 1.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </FilterGroup>
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="mt-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-blush-dark transition-colors hover:text-ink"
        >
          <X size={13} />
          {t('shop.clearFiltersShort', { count: activeCount })}
        </button>
      )}
    </div>
  )
}

export default FilterSidebar
