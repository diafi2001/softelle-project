import { SlidersHorizontal } from 'lucide-react'
import SelectMenu from '../ui/SelectMenu'
import { useTranslation } from '../../hooks/useTranslation'

const SORT_KEYS = {
  featured: 'shop.sortFeatured',
  newest: 'shop.sortNewest',
  'price-asc': 'shop.sortPriceAsc',
  'price-desc': 'shop.sortPriceDesc',
  'name-asc': 'shop.sortNameAsc',
}

function ShopToolbar({ count, sort, onSortChange, onOpenFilters, activeCount }) {
  const { t } = useTranslation()

  const sortOptions = Object.entries(SORT_KEYS).map(([value, key]) => ({
    value,
    label: t(key),
  }))

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenFilters}
          className="inline-flex h-11 items-center gap-2.5 rounded-full border border-ink/15 bg-white px-5 text-sm text-ink transition-colors duration-300 hover:border-ink/35 lg:hidden"
        >
          <SlidersHorizontal size={16} />
          {t('shop.filters')}
          {activeCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-blush-dark text-[0.6rem] font-medium text-white">
              {activeCount}
            </span>
          )}
        </button>
        <p className="text-sm font-light text-muted">
          <span className="font-medium text-ink">{count}</span>{' '}
          {count === 1 ? t('shop.piece') : t('shop.pieces')}
        </p>
      </div>

      <SelectMenu
        value={sort}
        options={sortOptions}
        onChange={onSortChange}
        label={t('shop.sort')}
      />
    </div>
  )
}

export default ShopToolbar
