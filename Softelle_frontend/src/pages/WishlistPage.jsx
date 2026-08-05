import { Link } from 'react-router-dom'
import { ChevronRight, Heart, ShoppingBag, Trash2 } from 'lucide-react'
import ProductCard from '../components/ui/ProductCard'
import { useProductsStore } from '../store/productsStore'
import { useWishlistStore } from '../store/wishlistStore'
import { useCartStore } from '../store/cartStore'
import { useToastStore } from '../store/toastStore'
import { useTranslation } from '../hooks/useTranslation'

function WishlistPage() {
  const { t } = useTranslation()
  const ids = useWishlistStore((state) => state.ids)
  const remove = useWishlistStore((state) => state.remove)
  const addItem = useCartStore((state) => state.addItem)
  const showToast = useToastStore((state) => state.show)
  const storeProducts = useProductsStore((state) => state.products)

  const items = storeProducts.filter((product) =>
    ids.some((id) => String(id) === String(product.id)),
  )

  const moveToBag = (product) => {
    addItem(product, { size: 'M', color: product.colors[0], quantity: 1 })
    remove(product.id)
    showToast(t('wishlist.toastMoved'))
  }

  if (items.length === 0) {
    return (
      <div className="container-luxe flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-ivory-deep text-blush-dark">
          <Heart size={32} />
        </div>
        <h1 className="font-display text-4xl font-medium text-ink">
          {t('wishlist.emptyTitle')}
        </h1>
        <p className="max-w-md text-base font-light leading-relaxed text-muted">
          {t('wishlist.emptyDesc')}
        </p>
        <Link
          to="/shop"
          className="mt-2 rounded-full bg-ink px-9 py-4 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
        >
          {t('wishlist.discover')}
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-ivory">
      <div className="container-luxe py-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-light text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            {t('shop.home')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <span className="text-ink">{t('wishlist.yourWishlist')}</span>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-medium text-ink sm:text-5xl">
              {t('wishlist.yourWishlist')}
            </h1>
            <p className="mt-2 text-sm font-light text-muted">
              {t('wishlist.savedPieces', {
                count: items.length,
                piece: items.length === 1 ? t('shop.piece') : t('shop.pieces'),
              })}
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {items.map((product) => (
            <div key={product.id} className="relative flex flex-col">
              <ProductCard product={product} />
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => moveToBag(product)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
                >
                  <ShoppingBag size={14} />
                  {t('wishlist.addToBag')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    remove(product.id)
                    showToast(t('wishlist.toastRemoved'))
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink/20 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ink-soft transition-colors duration-300 hover:border-ink hover:text-ink"
                >
                  <Trash2 size={14} />
                  {t('wishlist.remove')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WishlistPage
