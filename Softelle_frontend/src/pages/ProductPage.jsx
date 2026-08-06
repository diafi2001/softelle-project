import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ChevronRight,
  Heart,
  Check,
  Truck,
  RotateCcw,
  BadgeCheck,
  ShoppingBag,
} from 'lucide-react'
import ImageGallery from '../components/product/ImageGallery'
import QuantitySelector from '../components/product/QuantitySelector'
import SizeGuideModal from '../components/product/SizeGuideModal'
import ProductTabs from '../components/product/ProductTabs'
import Reviews from '../components/product/Reviews'
import StickyBuyPanel from '../components/product/StickyBuyPanel'
import ProductShelf from '../components/product/ProductShelf'
import PlaceholderPage from './PlaceholderPage'
import { PRODUCTS } from '../data/products'
import { colorName } from '../constants/colors'
import useRecentlyViewed from '../hooks/useRecentlyViewed'
import { useProductsStore, selectProductById } from '../store/productsStore'
import { useTranslation } from '../hooks/useTranslation'
import { useCartStore } from '../store/cartStore'
import { useWishlistStore } from '../store/wishlistStore'
import { formatMoney } from '../utils/money'
import { useToastStore } from '../store/toastStore'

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

function ProductPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const storeProducts = useProductsStore((state) => state.products)
  const product =
    useProductsStore(selectProductById(id)) ??
    PRODUCTS.find((item) => item.id === id)
  const { items, track } = useRecentlyViewed()

  const [color, setColor] = useState(product?.colors[0] ?? null)
  const [size, setSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)

  const wished = useWishlistStore((state) => state.ids.includes(product?.id))
  const toggleWishlist = useWishlistStore((state) => state.toggle)
  const addItem = useCartStore((state) => state.addItem)
  const showToast = useToastStore((state) => state.show)

  const galleryImages = useMemo(() => {
    if (!product) return []
    if (Array.isArray(product.gallery) && product.gallery.length > 0) {
      return product.gallery.filter((url) => url && url.trim())
    }
    const seed = product.image.split('/seed/')[1].split('/')[0]
    return [
      product.image,
      `https://picsum.photos/seed/${seed}-alt1/600/760`,
      `https://picsum.photos/seed/${seed}-alt2/600/760`,
      `https://picsum.photos/seed/${seed}-alt3/600/760`,
    ]
  }, [product])

  const related = useMemo(() => {
    if (!product) return []
    const pool = storeProducts.length > 0 ? storeProducts : PRODUCTS
    const same = pool.filter(
      (item) => item.id !== product.id && item.category === product.category,
    )
    const rest = pool.filter(
      (item) => item.id !== product.id && item.category !== product.category,
    )
    return [...same, ...rest].slice(0, 4)
  }, [product, storeProducts])

  const recentlyViewed = items
    .filter((item) => item.id !== product?.id)
    .slice(0, 4)

  useEffect(() => {
    if (product) track(product)
  }, [product, track])

  useEffect(() => {
    setColor(product?.colors[0] ?? null)
    setSize(null)
    setQuantity(1)
  }, [product])

  if (!product) {
    return (
      <PlaceholderPage
        title={t('product.notFound')}
        description={t('product.notFoundDesc')}
      />
    )
  }

  const handleAdd = () => {
    addItem(product, { size, color, quantity })
    setAdded(true)
    showToast(t('product.toastAdded'))
    window.setTimeout(() => setAdded(false), 1600)
  }

  const handleBuyNow = () => {
    if (!size) {
      showToast(t('product.selectSizeFirst'))
      return
    }
    navigate('/checkout', {
      state: {
        directOrder: { product, size, color, quantity },
      },
    })
  }

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0

  const colorLabel = (value) => t(`colors.${colorName(value)}`)

  return (
    <div className="bg-ivory">
      <div className="container-luxe py-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs font-light text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            {t('product.home')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <Link to="/shop" className="transition-colors hover:text-ink">
            {t('product.shop')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <Link
            to={`/shop?category=${product.category.toLowerCase()}`}
            className="transition-colors hover:text-ink"
          >
            {t(CATEGORY_KEYS[product.category] ?? product.category)}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ImageGallery images={galleryImages} name={product.name} />

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium uppercase tracking-[0.24em] text-blush-dark">
                  {t(CATEGORY_KEYS[product.category] ?? product.category)}
                </span>
                {product.badge && (
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.16em] text-gold">
                    {t(BADGE_KEYS[product.badge])}
                  </span>
                )}
              </div>
              <h1 className="font-display text-3xl font-medium text-ink sm:text-4xl lg:text-[2.75rem]">
                {product.name}
              </h1>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex gap-0.5 text-gold">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <svg key={index} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2l2.9 6.26 6.6.6-5 4.4 1.5 6.5L12 16.9 5.99 19.76l1.5-6.5-5-4.4 6.6-.6L12 2z" />
                    </svg>
                  ))}
                </span>
                <span className="font-light text-muted">
                  4.8 · {t('product.readReviews')}
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl text-ink">
                {formatMoney(product.price)}
              </span>
              {product.oldPrice && (
                <>
                  <span className="text-lg text-muted line-through">
                    {formatMoney(product.oldPrice)}
                  </span>
                  <span className="rounded-full bg-blush-soft px-3 py-1 text-xs font-medium text-blush-dark">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {product.colors.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink">
                  {t('product.color')} —{' '}
                  <span className="text-muted">{colorLabel(color)}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={colorLabel(value)}
                    aria-pressed={color === value}
                    onClick={() => setColor(value)}
                    className={`relative grid size-10 place-items-center rounded-full transition-transform duration-200 hover:scale-110 ${
                      color === value ? 'ring-2 ring-offset-2 ring-blush-dark' : ''
                    }`}
                  >
                    <span
                      className="block size-9 rounded-full border border-ink/10"
                      style={{ backgroundColor: value }}
                    />
                    {color === value && (
                      <span className="absolute text-white drop-shadow">
                        <svg width="13" height="10" viewBox="0 0 11 9" fill="none" aria-hidden="true">
                          <path d="M1 4.5L4 7.5L10 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            )}

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink">
                  {t('product.size')}
                </p>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="text-xs font-medium text-blush-dark underline underline-offset-4 transition-colors hover:text-ink"
                >
                  {t('product.sizeGuide')}
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((option) => {
                  const active = size === option
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSize(option)}
                      className={`grid h-12 min-w-12 place-items-center rounded-full border px-4 text-sm transition-all duration-200 ${
                        active
                          ? 'border-ink bg-ink text-ivory'
                          : 'border-ink/20 bg-white text-ink-soft hover:border-ink/50'
                      }`}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm font-light text-ink-soft">
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="size-2 rounded-full bg-emerald-500" />
                {t('product.inStock')}
              </span>
              · {t('product.shipsWithin')}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <QuantitySelector value={quantity} onChange={setQuantity} />
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-8 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark sm:flex-none sm:min-w-56"
              >
                {added ? (
                  <>
                    <Check size={16} /> {t('product.addedToBag')}
                  </>
                ) : (
                  <>
                    <ShoppingBag size={16} /> {t('product.addToBag')}
                  </>
                )}
              </button>
              <button
                type="button"
                aria-label={
                  wished
                    ? t('product.removeFromWishlist')
                    : t('product.addToWishlist')
                }
                onClick={() => {
                  toggleWishlist(product.id)
                  showToast(
                    wished
                      ? t('product.toastRemoved')
                      : t('product.toastSaved'),
                  )
                }}
                className="grid size-13 place-items-center rounded-full border border-ink/20 bg-white text-ink transition-all duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
              >
                <Heart size={19} className={wished ? 'fill-blush-dark text-blush-dark' : ''} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full border-2 border-ink/80 px-8 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory"
            >
              {t('product.buyNow')}
            </button>

            <div className="mt-2 grid grid-cols-1 gap-3 rounded-[1.75rem] border border-ink/8 bg-white p-6 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Truck size={20} className="shrink-0 text-blush-dark" />
                <div>
                  <p className="text-xs font-medium text-ink">
                    {t('product.freeDelivery')}
                  </p>
                  <p className="text-[0.7rem] font-light text-muted">
                    {t('product.freeDeliveryDesc')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <RotateCcw size={20} className="shrink-0 text-blush-dark" />
                <div>
                  <p className="text-xs font-medium text-ink">
                    {t('product.easyReturns')}
                  </p>
                  <p className="text-[0.7rem] font-light text-muted">
                    {t('product.easyReturnsDesc')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BadgeCheck size={20} className="shrink-0 text-blush-dark" />
                <div>
                  <p className="text-xs font-medium text-ink">
                    {t('product.luxuryQuality')}
                  </p>
                  <p className="text-[0.7rem] font-light text-muted">
                    {t('product.luxuryQualityDesc')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-14">
          <ProductTabs
            description={t('product.productDesc', {
              name: product.name,
              category: t(
                CATEGORY_KEYS[product.category] ?? product.category,
              ).toLowerCase(),
            })}
            category={t(CATEGORY_KEYS[product.category] ?? product.category)}
          />
        </div>

        <section className="mt-20 border-t border-ink/8 pt-16">
          <div className="mb-10">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('product.reviewsEyebrow')}
            </span>
            <h2 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
              {t('product.reviewsTitle')}
            </h2>
          </div>
          <Reviews productName={product.name} productId={product.id} />
        </section>
      </div>

      <div className="border-t border-ink/8 bg-ivory-deep/40">
        <div className="container-luxe">
          <ProductShelf
            eyebrow={t('product.completeTheLook')}
            title={t('product.youMayAlso')}
            products={related}
            viewAllHref={`/shop?category=${product.category.toLowerCase()}`}
          />
          {recentlyViewed.length > 0 && (
            <div className="pb-4">
              <ProductShelf
                eyebrow={t('product.continueBrowsing')}
                title={t('product.recentlyViewed')}
                products={recentlyViewed}
                viewAllHref="/shop"
              />
            </div>
          )}
        </div>
      </div>

      <StickyBuyPanel
        price={product.price}
        oldPrice={product.oldPrice}
        selected={size ? `${size} · ${colorLabel(color)}` : null}
        onAddToCart={handleAdd}
        onBuyNow={handleBuyNow}
        added={added}
      />

      <SizeGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  )
}

export default ProductPage
