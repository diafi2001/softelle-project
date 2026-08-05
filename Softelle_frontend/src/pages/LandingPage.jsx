import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Feather,
  MessageCircle,
  Package,
  Play,
  Plus,
  Quote,
  RefreshCcw,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Wallet,
} from 'lucide-react'
import Reveal from '../components/ui/Reveal'
import PlaceholderPage from './PlaceholderPage'
import { PRODUCTS, SIZES } from '../data/products'
import {
  usePublicSettingsStore,
  selectPublicSettings,
} from '../store/settingsStore'
import { useLandingStore } from '../admin/stores/landingStore'
import { useTranslation } from '../hooks/useTranslation'
import { useToastStore } from '../store/toastStore'
import { formatMoney, getActiveCurrency } from '../utils/money'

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

const FEATURES = [
  { icon: Feather, titleKey: 'feat1Title', descKey: 'feat1Desc' },
  { icon: Scissors, titleKey: 'feat2Title', descKey: 'feat2Desc' },
  { icon: Sparkles, titleKey: 'feat3Title', descKey: 'feat3Desc' },
  { icon: Droplets, titleKey: 'feat4Title', descKey: 'feat4Desc' },
]

const FAQS = [
  { qKey: 'faqQ1', aKey: 'faqA1' },
  { qKey: 'faqQ2', aKey: 'faqA2' },
  { qKey: 'faqQ3', aKey: 'faqA3' },
  { qKey: 'faqQ4', aKey: 'faqA4' },
]

const YOUTUBE_ID = (url) => {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/,
  )
  return match ? match[1] : null
}

const mediaType = (url) => {
  if (YOUTUBE_ID(url)) return 'youtube'
  if (/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(url)) return 'video'
  return 'image'
}

function toUi(api) {
  const basePrice = Number(api.price) || 0
  const salePrice =
    api.discountPrice != null && Number(api.discountPrice) > 0
      ? Number(api.discountPrice)
      : null
  return {
    id: api.id,
    name: api.name,
    sku: api.sku,
    description: api.description,
    badge: api.badge || null,
    category: api.category,
    brand: api.brand,
    price: salePrice ?? basePrice,
    oldPrice: salePrice != null ? basePrice : null,
    image: api.image,
    gallery: Array.isArray(api.gallery) ? api.gallery : [],
    colors: Array.isArray(api.colors)
      ? api.colors.map((c) => c.hex).filter(Boolean)
      : [],
    colorNames: Object.fromEntries(
      (Array.isArray(api.colors) ? api.colors : [])
        .filter((c) => c.hex)
        .map((c) => [c.hex, c.name]),
    ),
    sizes:
      Array.isArray(api.sizes) && api.sizes.length ? api.sizes : SIZES,
    stock: api.stock ?? 0,
  }
}

function Stars({ value, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          fill={i <= Math.round(value) ? 'currentColor' : 'none'}
          className={i <= Math.round(value) ? '' : 'text-ink/20'}
        />
      ))}
    </span>
  )
}

function WaLink(phone, text) {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!digits) return null
  const intl = digits.startsWith('0') ? `213${digits.slice(1)}` : digits
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`
}

function Media({ item, alt, className = '' }) {
  const type = mediaType(item)
  if (type === 'youtube') {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${YOUTUBE_ID(item)}`}
        title={alt}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className={['aspect-video w-full', className].join(' ')}
      />
    )
  }
  if (type === 'video') {
    return (
      <video
        src={item}
        controls
        autoPlay
        muted
        loop
        playsInline
        className={['aspect-[4/5] w-full object-cover', className].join(' ')}
      />
    )
  }
  return <img src={item} alt={alt} className={['w-full object-cover', className].join(' ')} />
}

function LandingPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const showToast = useToastStore((state) => state.show)

  const settings = usePublicSettingsStore(selectPublicSettings)
  const fetchSettings = usePublicSettingsStore((state) => state.fetchSettings)
  const enabledIds = useLandingStore((state) => state.enabledIds)
  const enabled = id ? enabledIds.includes(String(id)) : false

  const fallback = useMemo(() => PRODUCTS.find((p) => p.id === id) ?? null, [id])
  const [product, setProduct] = useState(fallback)
  const [reviews, setReviews] = useState([])
  const [reviewStats, setReviewStats] = useState({ averageRating: 0, count: 0 })
  const [mainIndex, setMainIndex] = useState(0)
  const [color, setColor] = useState(null)
  const [size, setSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [faqOpen, setFaqOpen] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/products/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (cancelled) return
        const ui = toUi(data)
        setProduct(ui)
        setColor(ui.colors[0] ?? null)
        setMainIndex(0)
      })
      .catch(() => {
        if (!cancelled) setProduct(fallback)
      })
    return () => {
      cancelled = true
    }
  }, [id, fallback])

  useEffect(() => {
    if (!product) return
    let cancelled = false
    fetch(`/api/products/${product.id}/reviews`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setReviews(data)
      })
      .catch(() => {})
    fetch(`/api/products/${product.id}/reviews/stats`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled && data?.count) setReviewStats(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [product?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!settings) fetchSettings()
  }, [settings, fetchSettings])

  const store = settings?.store
  const currency = useMemo(() => {
    const raw = store?.currency
    if (raw) return raw === 'DA' ? 'DZD' : raw
    return getActiveCurrency()
  }, [store])

  const gallery = useMemo(() => {
    if (!product) return []
    const images = Array.isArray(product.gallery)
      ? product.gallery.filter((url) => url && url.trim())
      : []
    if (images.length) return images
    return product.image ? [product.image] : []
  }, [product])

  useEffect(() => {
    if (!product) return
    const title = `${product.name} — ${store?.name ?? 'Softelle'}`
    document.title = title
    const setMeta = (property, content) => {
      const node = document.querySelector(`meta[property="${property}"]`)
      if (node && content) node.setAttribute('content', content)
    }
    setMeta('og:title', title)
    setMeta('og:description', product.description ?? '')
    setMeta('og:image', gallery[0] ?? '')
  }, [product, store, gallery])

  if (!product) {
    return (
      <PlaceholderPage
        title={t('product.notFound')}
        description={t('product.notFoundDesc')}
      />
    )
  }

  if (!enabled) {
    return (
      <PlaceholderPage
        title={t('landing.unavailableTitle')}
        description={t('landing.unavailableDesc')}
      />
    )
  }

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0
  const categoryLabel = CATEGORY_KEYS[product.category]
    ? t(CATEGORY_KEYS[product.category])
    : product.category ?? ''
  const badgeKey = BADGE_KEYS[product.badge]
  const threshold = formatMoney(settings?.shipping?.freeThreshold, currency)
  const stockState =
    product.stock === 0
      ? 'out'
      : product.stock <= 5
        ? 'low'
        : 'in'

  const handleOrder = () => {
    if (!size) {
      showToast(t('product.selectSizeFirst'))
      return
    }
    navigate('/checkout', {
      state: { directOrder: { product, size, color, quantity } },
    })
  }

  const waText = `Bonjour ${store?.name ?? 'Softelle'} 👋 Je souhaite commander : ${product.name} (${categoryLabel}, ${formatMoney(product.price, currency)}${product.sku ? ` — réf ${product.sku}` : ''})`
  const waUrl = WaLink(store?.phone, waText)

  const anchor = 'scroll-smooth'

  return (
    <div className={`min-h-screen bg-ivory text-ink ${anchor}`}>
      <div className="bg-ink py-2 text-center text-xs font-medium tracking-[0.2em] text-ivory uppercase">
        {settings?.shipping
          ? t('nav.announcement', { threshold })
          : store?.tagline ?? 'Luxury sleepwear, satin robes & loungewear'}
      </div>

      <header className="sticky top-0 z-30 border-b border-ink/10 bg-ivory/90 backdrop-blur">
        <div className="container-luxe flex h-16 items-center justify-between gap-4">
          <Link to="/" className="font-display text-2xl tracking-[0.2em]">
            {store?.name ?? 'Softelle'}
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink/60 md:flex">
            <a href="#gallery" className="transition-colors hover:text-ink">
              {t('landing.galleryTitle')}
            </a>
            <a href="#details" className="transition-colors hover:text-ink">
              {t('landing.detailsTitle')}
            </a>
            <a href="#faq" className="transition-colors hover:text-ink">
              {t('landing.faqTitle')}
            </a>
          </nav>
          <button
            type="button"
            onClick={handleOrder}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold tracking-wide text-ivory uppercase transition-transform hover:scale-105"
          >
            <ShoppingBag size={14} />
            {t('landing.buyNow')}
          </button>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -left-32 top-10 size-96 rounded-full bg-blush/50 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-blush-dark/20 blur-3xl" />

          <div className="container-luxe relative grid grid-cols-1 gap-12 py-14 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
            <div>
              <Reveal>
                <span className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-blush/40 px-3 py-1 text-[11px] font-semibold tracking-wide text-blush-dark uppercase">
                  <Sparkles size={13} />
                  {t('landing.eyebrow')}
                </span>
                {badgeKey && (
                  <span className="mb-5 ml-2 inline-flex items-center rounded-full bg-ink px-3 py-1 text-[11px] font-semibold tracking-wide text-ivory uppercase">
                    {t(badgeKey)}
                  </span>
                )}
                <h1 className="font-display text-5xl leading-[1.05] text-ink lg:text-6xl">
                  {product.name}
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">
                  {t('landing.heroSub', {
                    name: product.name,
                    category: categoryLabel,
                  })}
                </p>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="font-display text-4xl text-blush-dark">
                    {formatMoney(product.price, currency)}
                  </span>
                  {product.oldPrice && (
                    <span className="text-xl text-ink/40 line-through">
                      {formatMoney(product.oldPrice, currency)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-ivory">
                      -{discount}%
                    </span>
                  )}
                </div>
                {stockState === 'low' && (
                  <p className="mt-2 text-sm font-medium text-red-500">
                    {t('landing.limitedStock', { count: product.stock })}
                  </p>
                )}
                {stockState === 'out' && (
                  <p className="mt-2 text-sm font-medium text-red-500">
                    {t('landing.specOutOfStock')}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-2 text-sm text-ink/60">
                  <Stars value={reviewStats.count ? reviewStats.averageRating : 5} />
                  <span>
                    {reviewStats.count
                      ? `${reviewStats.averageRating.toFixed(1)} · ${reviewStats.count}`
                      : t('landing.heroRating')}
                  </span>
                </div>
              </Reveal>

              <Reveal delay={0.18}>
                {product.colors.length > 0 && (
                  <div className="mt-7">
                    <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-ink/60 uppercase">
                      {t('product.color')}
                    </p>
                    <div className="flex gap-2.5">
                      {product.colors.map((hex) => (
                        <button
                          type="button"
                          key={hex}
                          onClick={() => setColor(hex)}
                          title={product.colorNames?.[hex] ?? hex}
                          className={[
                            'flex h-9 w-9 items-center justify-center rounded-full border transition-transform',
                            color === hex
                              ? 'scale-110 border-ink'
                              : 'border-ink/20 hover:scale-105',
                          ].join(' ')}
                          style={{ backgroundColor: hex }}
                        >
                          {color === hex && (
                            <Check size={15} className="text-white mix-blend-difference" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-7">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-semibold tracking-[0.2em] text-ink/60 uppercase">
                      {t('product.size')}
                    </p>
                    <Link
                      to="/size-guide"
                      className="text-xs font-medium text-blush-dark underline-offset-2 hover:underline"
                    >
                      {t('landing.sizeGuideHint')}
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((item) => (
                      <button
                        type="button"
                        key={item}
                        onClick={() => setSize(item)}
                        className={[
                          'min-w-12 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
                          size === item
                            ? 'border-ink bg-ink text-ivory'
                            : 'border-ink/20 hover:border-ink',
                        ].join(' ')}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-7 flex items-center gap-4">
                  <span className="text-xs font-semibold tracking-[0.2em] text-ink/60 uppercase">
                    {t('product.quantityLabel')}
                  </span>
                  <div className="flex items-center rounded-full border border-ink/20">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 text-lg"
                      aria-label={t('product.decreaseQty')}
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center font-medium">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-4 py-2 text-lg"
                      aria-label={t('product.increaseQty')}
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm text-ink/50">
                    {stockState === 'out' ? t('landing.specOutOfStock') : t('product.shipsWithin')}
                  </span>
                </div>
              </Reveal>

              <Reveal delay={0.26}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleOrder}
                    disabled={stockState === 'out'}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-sm font-semibold tracking-wide text-ivory uppercase transition-transform hover:scale-[1.02] disabled:opacity-40"
                  >
                    <ShoppingBag size={17} />
                    {t('landing.buyNow')}
                  </button>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-ink/20 px-8 py-4 text-sm font-semibold tracking-wide text-ink uppercase transition-colors hover:border-ink"
                    >
                      <MessageCircle size={17} />
                      {t('landing.whatsapp')}
                    </a>
                  )}
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.15} className="relative">
              <div className="relative overflow-hidden rounded-[2rem] bg-ink/5 shadow-2xl">
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                  className="aspect-[4/5]"
                >
                  {gallery[0] ? (
                    <Media item={gallery[0]} alt={product.name} className="aspect-[4/5]" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blush/40 to-blush-dark/20 font-display text-4xl text-blush-dark">
                      {store?.name?.[0] ?? 'S'}
                    </div>
                  )}
                </motion.div>
              </div>
              <div className="absolute -left-4 top-6 flex items-center gap-2 rounded-2xl bg-ivory/95 px-4 py-3 shadow-xl backdrop-blur">
                <Truck size={18} className="text-blush-dark" />
                <div className="text-xs">
                  <p className="font-semibold text-ink">{t('landing.deliveryChip')}</p>
                  <p className="text-ink/50">{t('landing.trust1Title')}</p>
                </div>
              </div>
              <div className="absolute -right-3 bottom-8 flex items-center gap-2 rounded-2xl bg-ivory/95 px-4 py-3 shadow-xl backdrop-blur">
                <Wallet size={18} className="text-blush-dark" />
                <div className="text-xs">
                  <p className="font-semibold text-ink">{t('landing.codChip')}</p>
                  <p className="text-ink/50">{t('landing.trust2Desc')}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="border-y border-ink/10 bg-white/60">
          <div className="container-luxe grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
            {[
              { icon: Truck, title: 'trust1Title', desc: 'trust1Desc' },
              { icon: Wallet, title: 'trust2Title', desc: 'trust2Desc' },
              { icon: RefreshCcw, title: 'trust3Title', desc: 'trust3Desc' },
              { icon: ShieldCheck, title: 'trust4Title', desc: 'trust4Desc' },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blush/30 text-blush-dark">
                  <item.icon size={20} />
                </span>
                <div className="text-sm">
                  <p className="font-semibold text-ink">{t(`landing.${item.title}`)}</p>
                  <p className="text-ink/50">{t(`landing.${item.desc}`)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {gallery.length > 0 && (
          <section id="gallery" className="container-luxe py-16 lg:py-24">
            <Reveal className="mb-10 text-center">
              <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-blush-dark uppercase">
                {t('landing.galleryTitle')}
              </p>
              <h2 className="font-display text-3xl text-ink lg:text-4xl">
                {t('landing.gallerySubtitle')}
              </h2>
            </Reveal>

            <Reveal className="mx-auto max-w-4xl">
              <div className="relative">
                <div className="overflow-hidden rounded-3xl bg-ink/5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={mainIndex}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      transition={{ duration: 0.35 }}
                    >
                      <Media
                        item={gallery[mainIndex]}
                        alt={`${product.name} — ${mainIndex + 1}`}
                        className={
                          mediaType(gallery[mainIndex]) === 'youtube'
                            ? 'aspect-video'
                            : 'aspect-[4/3]'
                        }
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setMainIndex((i) => (i - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Previous"
                      className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-ink shadow-lg transition-transform hover:scale-110"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMainIndex((i) => (i + 1) % gallery.length)}
                      aria-label="Next"
                      className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-ink shadow-lg transition-transform hover:scale-110"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {gallery.map((item, index) => (
                    <button
                      type="button"
                      key={`${item}-${index}`}
                      onClick={() => setMainIndex(index)}
                      className={[
                        'relative h-20 w-16 overflow-hidden rounded-xl border-2 transition-all',
                        mainIndex === index
                          ? 'border-ink'
                          : 'border-transparent opacity-70 hover:opacity-100',
                      ].join(' ')}
                    >
                      {mediaType(item) === 'image' ? (
                        <img src={item} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center bg-ink/80 text-ivory">
                          <Play size={18} fill="currentColor" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </Reveal>
          </section>
        )}

        <section className="bg-white/60 py-16 lg:py-24">
          <div className="container-luxe">
            <Reveal className="mb-10 text-center">
              <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-blush-dark uppercase">
                {t('landing.featuresEyebrow')}
              </p>
              <h2 className="font-display text-3xl text-ink lg:text-4xl">
                {t('landing.featuresTitle')}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-ink/60">
                {t('landing.featuresSubtitle')}
              </p>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature, index) => (
                <Reveal key={feature.titleKey} delay={index * 0.08}>
                  <div className="group h-full rounded-3xl border border-ink/10 bg-ivory p-6 transition-all hover:-translate-y-1 hover:border-blush-dark/40 hover:shadow-xl">
                    <span className="grid size-12 place-items-center rounded-2xl bg-blush/30 text-blush-dark transition-transform group-hover:scale-110">
                      <feature.icon size={22} />
                    </span>
                    <h3 className="mt-5 font-display text-lg text-ink">
                      {t(`landing.${feature.titleKey}`)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/60">
                      {t(`landing.${feature.descKey}`)}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="details" className="container-luxe py-16 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-blush-dark uppercase">
                {t('landing.detailsTitle')}
              </p>
              <h2 className="font-display text-3xl text-ink lg:text-4xl">
                {t('landing.detailsSubtitle')}
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink/70">
                {t('product.productDesc', { name: product.name, category: categoryLabel })}
              </p>
              {product.description && (
                <p className="mt-4 leading-relaxed text-ink/60">{product.description}</p>
              )}
              <ul className="mt-7 space-y-3">
                {[
                  t('product.tabCareLine1'),
                  t('product.tabCareLine2'),
                  t('product.tabCareLine3'),
                  t('product.tabCareLine4'),
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm text-ink/70">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-blush/40 text-blush-dark">
                      <Check size={12} />
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="rounded-3xl border border-ink/10 bg-white/70 p-7">
                <h3 className="mb-5 font-display text-xl text-ink">
                  {t('product.tabDetails')}
                </h3>
                <dl className="divide-y divide-ink/10">
                  {[
                    { label: t('landing.specSku'), value: product.sku || '—' },
                    { label: t('landing.specCategory'), value: categoryLabel },
                    product.brand
                      ? { label: t('landing.specBrand'), value: product.brand }
                      : null,
                    {
                      label: t('landing.specStock'),
                      value:
                        stockState === 'out'
                          ? t('landing.specOutOfStock')
                          : stockState === 'low'
                            ? t('landing.specLowStock')
                            : t('landing.specInStock'),
                    },
                  ]
                    .filter(Boolean)
                    .map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between py-3.5 text-sm"
                      >
                        <dt className="text-ink/50">{row.label}</dt>
                        <dd className="font-medium text-ink">{row.value}</dd>
                      </div>
                    ))}
                </dl>
                <div className="mt-5 flex flex-col gap-2 border-t border-ink/10 pt-5 text-sm text-ink/60">
                  <span className="flex items-center gap-2">
                    <Package size={15} className="text-blush-dark" />
                    {t('product.tabShippingLine1')}
                  </span>
                  <span className="flex items-center gap-2">
                    <Truck size={15} className="text-blush-dark" />
                    {t('product.tabShippingLine2')}
                  </span>
                  <span className="flex items-center gap-2">
                    <RefreshCcw size={15} className="text-blush-dark" />
                    {t('product.tabShippingLine3')}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {reviewStats.count > 0 && reviews.length > 0 && (
          <section className="bg-white/60 py-16 lg:py-24">
            <div className="container-luxe">
              <Reveal className="mb-10 text-center">
                <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-blush-dark uppercase">
                  {t('landing.reviewsTitle')}
                </p>
                <h2 className="font-display text-3xl text-ink lg:text-4xl">
                  {t('landing.reviewsSubtitle')}
                </h2>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <Stars value={reviewStats.averageRating} size={18} />
                  <span className="font-display text-2xl text-ink">
                    {reviewStats.averageRating.toFixed(1)}
                  </span>
                  <span className="text-sm text-ink/50">
                    · {reviewStats.count}
                  </span>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {reviews.slice(0, 3).map((review, index) => (
                  <Reveal key={review.id ?? index} delay={index * 0.08}>
                    <div className="flex h-full flex-col rounded-3xl border border-ink/10 bg-ivory p-6">
                      <Quote size={22} className="text-blush" />
                      <div className="mt-3">
                        <Stars value={review.rating} />
                      </div>
                      {review.title && (
                        <h3 className="mt-3 font-display text-base text-ink">
                          {review.title}
                        </h3>
                      )}
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/70">
                        {review.text}
                      </p>
                      <div className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4">
                        <span className="grid size-9 place-items-center rounded-full bg-blush/30 text-xs font-semibold text-blush-dark uppercase">
                          {review.customerName?.[0] ?? 'C'}
                        </span>
                        <div className="text-xs">
                          <p className="font-semibold text-ink">
                            {review.customerName || 'Softelle client'}
                          </p>
                          {review.verified && (
                            <p className="flex items-center gap-1 text-ink/50">
                              <BadgeCheck size={12} className="text-green-600" />
                              {t('landing.reviewVerified')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        <section id="faq" className="container-luxe py-16 lg:py-24">
          <Reveal className="mb-10 text-center">
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-blush-dark uppercase">
              {t('landing.faqTitle')}
            </p>
            <h2 className="font-display text-3xl text-ink lg:text-4xl">
              {t('landing.faqSubtitle')}
            </h2>
          </Reveal>

          <div className="mx-auto max-w-3xl space-y-3">
            {FAQS.map((faq, index) => {
              const open = faqOpen === index
              return (
                <Reveal key={faq.qKey} delay={index * 0.05}>
                  <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white/70">
                    <button
                      type="button"
                      onClick={() => setFaqOpen(open ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="font-display text-lg text-ink">
                        {t(`landing.${faq.qKey}`)}
                      </span>
                      <span
                        className={[
                          'grid size-8 shrink-0 place-items-center rounded-full bg-blush/30 text-blush-dark transition-transform',
                          open ? 'rotate-45' : '',
                        ].join(' ')}
                      >
                        <Plus size={16} />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <p className="px-6 pb-6 leading-relaxed text-ink/60">
                            {t(`landing.${faq.aKey}`)}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </section>

        <section className="container-luxe pb-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-16 text-center text-ivory lg:px-16 lg:py-24">
              <div className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-blush/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full bg-blush-dark/40 blur-3xl" />
              <div className="relative">
                <h2 className="font-display text-4xl leading-tight lg:text-5xl">
                  {t('landing.finalTitle', { name: product.name })}
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-ivory/70">
                  {t('landing.finalSubtitle')}
                </p>
                <p className="mt-3 text-sm font-medium text-blush">
                  {t('landing.finalNote', { threshold })}
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleOrder}
                    disabled={stockState === 'out'}
                    className="inline-flex items-center gap-2 rounded-full bg-ivory px-8 py-4 text-sm font-semibold tracking-wide text-ink uppercase transition-transform hover:scale-105 disabled:opacity-40"
                  >
                    <ShoppingBag size={16} />
                    {t('landing.finalCta')}
                  </button>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-ivory/30 px-8 py-4 text-sm font-semibold tracking-wide text-ivory uppercase transition-colors hover:bg-ivory/10"
                    >
                      <MessageCircle size={16} />
                      {t('landing.whatsapp')}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-ink/10 bg-ink text-ivory">
        <div className="container-luxe flex flex-col items-center gap-2 py-10 text-center">
          <p className="font-display text-2xl tracking-[0.2em]">
            {store?.name ?? 'Softelle'}
          </p>
          <p className="text-sm text-ivory/60">{store?.tagline ?? ''}</p>
          {store?.phone && (
            <p className="mt-2 text-sm text-ivory/80" dir="ltr">
              {store.phone}
            </p>
          )}
          <Link
            to="/shop"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-ivory px-6 py-3 text-xs font-semibold tracking-wide text-ink uppercase"
          >
            {t('product.continueBrowsing')}
            <ArrowRight size={14} />
          </Link>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
