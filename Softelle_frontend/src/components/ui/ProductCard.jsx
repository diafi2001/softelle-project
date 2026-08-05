import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Plus, Check } from 'lucide-react'
import Badge from './Badge'
import { useWishlistStore } from '../../store/wishlistStore'
import { useCartStore } from '../../store/cartStore'
import { useToastStore } from '../../store/toastStore'
import { useTranslation } from '../../hooks/useTranslation'
import { formatMoney } from '../../utils/money'

const BADGE_TONE = {
  'Best Seller': 'ink',
  New: 'gold',
  Trending: 'blush',
}

const BADGE_KEYS = {
  'Best Seller': 'product.badgeBestSeller',
  New: 'product.badgeNew',
  Trending: 'product.badgeTrending',
}

const CATEGORY_KEYS = {
  Sleepwear: 'home.catSleep',
  Pajamas: 'home.catPajamas',
  Robes: 'home.catRobes',
  Loungewear: 'home.catLounge',
}

function ProductCard({ product }) {
  const { t } = useTranslation()
  const [added, setAdded] = useState(false)
  const wished = useWishlistStore((state) => state.ids.includes(product.id))
  const toggleWishlist = useWishlistStore((state) => state.toggle)
  const addItem = useCartStore((state) => state.addItem)
  const showToast = useToastStore((state) => state.show)

  const handleAdd = () => {
    addItem(product, { size: 'M', color: product.colors[0], quantity: 1 })
    setAdded(true)
    showToast(t('product.toastAdded'))
    window.setTimeout(() => setAdded(false), 1600)
  }

  const handleWishlist = () => {
    toggleWishlist(product.id)
    showToast(
      wished ? t('product.toastRemoved') : t('product.toastSaved'),
    )
  }

  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex w-full min-w-0 flex-col"
    >
      <div className="relative overflow-hidden rounded-[1.75rem] bg-ivory-deep">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
        />

        {product.badge && (
          <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4">
            <Badge tone={BADGE_TONE[product.badge] ?? 'ink'}>
              {t(BADGE_KEYS[product.badge])}
            </Badge>
          </div>
        )}

        {product.oldPrice && (
          <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4">
            <Badge tone="sale">
              -{Math.round((1 - product.price / product.oldPrice) * 100)}%
            </Badge>
          </div>
        )}

        <button
          type="button"
          aria-label={
            wished
              ? t('product.removeFromWishlist')
              : t('product.addToWishlist')
          }
          onClick={(event) => {
            event.preventDefault()
            handleWishlist()
          }}
          className="absolute right-4 bottom-4 grid size-10 place-items-center rounded-full bg-white/90 text-ink shadow-card backdrop-blur transition-all duration-300 hover:scale-105 hover:bg-white rtl:right-auto rtl:left-4"
        >
          <Heart
            size={17}
            className={wished ? 'fill-blush-dark text-blush-dark' : ''}
          />
        </button>

        <button
          type="button"
          aria-label={added ? t('product.addedToBag') : t('product.addToBag')}
          onClick={(event) => {
            event.preventDefault()
            handleAdd()
          }}
          className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-ink/90 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 hover:bg-blush-dark rtl:left-auto rtl:right-4"
        >
          {added ? (
            <>
              <Check size={14} /> {t('product.addedToBag')}
            </>
          ) : (
            <>
              <Plus size={14} /> {t('product.addToBag')}
            </>
          )}
        </button>
      </div>

      <div className="flex flex-col gap-1 px-1 pt-4">
        <span className="text-[0.7rem] font-medium uppercase tracking-[0.22em] text-muted">
          {t(CATEGORY_KEYS[product.category] ?? product.category)}
        </span>
        <h3 className="font-display text-lg leading-snug text-ink">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium text-ink">
            {formatMoney(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-sm text-muted line-through">
              {formatMoney(product.oldPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
