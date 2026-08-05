import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronRight,
  Trash2,
  Minus,
  Plus,
  TicketPercent,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react'
import {
  useCartStore,
  selectSubtotal,
} from '../store/cartStore'
import { useToastStore } from '../store/toastStore'
import { colorName } from '../constants/colors'
import { useTranslation } from '../hooks/useTranslation'
import { formatMoney } from '../utils/money'
import { getShippingSettings } from '../utils/shipping'

const CATEGORY_KEYS = {
  Sleepwear: 'home.catSleep',
  Pajamas: 'home.catPajamas',
  Robes: 'home.catRobes',
  Loungewear: 'home.catLounge',
}

function CartPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const items = useCartStore((state) => state.items)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const clearCart = useCartStore((state) => state.clearCart)
  const promo = useCartStore((state) => state.promo)
  const applyPromo = useCartStore((state) => state.applyPromo)
  const removePromo = useCartStore((state) => state.removePromo)
  const subtotal = useCartStore(selectSubtotal)
  const showToast = useToastStore((state) => state.show)

  const [code, setCode] = useState('')
  const [promoError, setPromoError] = useState(false)

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const discount = promo ? subtotal * promo : 0
  const shippingSettings = getShippingSettings()
  const freeThreshold = shippingSettings?.freeThreshold ?? null
  const defaultHomeFee = shippingSettings?.defaultHomeFee ?? null
  const shipping =
    subtotal === 0 ||
    (freeThreshold != null && subtotal - discount >= freeThreshold)
      ? 0
      : defaultHomeFee ?? 0
  const total = subtotal - discount + shipping

  const applyPromoCode = () => {
    const ok = applyPromo(code)
    setPromoError(!ok)
    if (ok) showToast(t('cart.toastCode', { code: code.trim().toUpperCase() }))
  }

  const handleCheckout = () => {
    navigate('/checkout')
  }

  if (items.length === 0) {
    return (
      <div className="container-luxe flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-ivory-deep text-blush-dark">
          <ShoppingBag size={32} />
        </div>
        <h1 className="font-display text-4xl font-medium text-ink">
          {t('cart.emptyTitle')}
        </h1>
        <p className="max-w-md text-base font-light leading-relaxed text-muted">
          {t('cart.emptyDesc')}
        </p>
        <Link
          to="/shop"
          className="mt-2 rounded-full bg-ink px-9 py-4 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
        >
          {t('cart.startShopping')}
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
          <span className="text-ink">{t('cart.shoppingBag')}</span>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-medium text-ink sm:text-5xl">
              {t('cart.yourBag')}
            </h1>
            <p className="mt-2 text-sm font-light text-muted">
              {itemCount} {itemCount === 1 ? t('shop.piece') : t('shop.pieces')}{' '}
              · {formatMoney(subtotal)} {t('cart.subtotalLabel')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              clearCart()
              showToast(t('cart.toastCleared'))
            }}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
          >
            <Trash2 size={14} />
            {t('cart.clearBag')}
          </button>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="flex flex-col gap-6">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col gap-5 rounded-[1.75rem] border border-ink/8 bg-white p-5 sm:flex-row sm:p-6"
              >
                <Link
                  to={`/product/${item.id}`}
                  className="shrink-0 overflow-hidden rounded-2xl bg-ivory-deep"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-40 w-32 object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted">
                        {t(CATEGORY_KEYS[item.category] ?? item.category)}
                      </span>
                      <Link
                        to={`/product/${item.id}`}
                        className="mt-0.5 block truncate font-display text-lg text-ink transition-colors hover:text-blush-dark"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-sm font-light text-muted">
                        {item.size} · {t(`colors.${colorName(item.color)}`)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`${t('cart.remove')} ${item.name}`}
                      onClick={() => removeItem(item.key)}
                      className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-ivory-deep hover:text-ink"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
                    <div className="inline-flex items-center rounded-full border border-ink/15">
                      <button
                        type="button"
                        aria-label={t('product.decreaseQty')}
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="grid size-10 place-items-center text-ink transition-colors hover:text-blush-dark"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-ink">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={t('product.increaseQty')}
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="grid size-10 place-items-center text-ink transition-colors hover:text-blush-dark"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.oldPrice && (
                        <span className="text-sm text-muted line-through">
                          {formatMoney(item.oldPrice)}
                        </span>
                      )}
                      <span className="font-display text-lg text-ink">
                        {formatMoney(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link
              to="/shop"
              className="group inline-flex w-fit items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-blush-dark transition-colors hover:text-ink"
            >
              {t('cart.continueShopping')}
              <ArrowRight
                size={14}
                className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              />
            </Link>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.75rem] border border-ink/8 bg-white p-7">
              <h2 className="font-display text-xl text-ink">{t('cart.orderSummary')}</h2>

              <div className="mt-5">
                <label
                  htmlFor="promo-code"
                  className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-ink"
                >
                  <TicketPercent size={15} className="text-blush-dark" />
                  {t('cart.promoCode')}
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value)
                      setPromoError(false)
                    }}
                    placeholder="SOFTELLE10"
                    className="h-12 min-w-0 flex-1 rounded-full border border-ink/15 bg-ivory px-5 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted focus:border-blush-dark"
                  />
                  <button
                    type="button"
                    onClick={applyPromoCode}
                    className="h-12 rounded-full bg-ink px-6 text-xs font-medium uppercase tracking-[0.14em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
                  >
                    {t('cart.apply')}
                  </button>
                </div>
                {promo ? (
                  <AnimatePresence>
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 flex items-center gap-2 text-xs font-medium text-emerald-700"
                    >
                      {t('cart.promoApplied', { percent: (promo * 100).toFixed(0) })}
                      <button
                        type="button"
                        onClick={() => {
                          removePromo()
                          showToast(t('cart.toastPromoRemoved'))
                        }}
                        className="underline underline-offset-2 transition-colors hover:text-ink"
                      >
                        {t('cart.remove')}
                      </button>
                    </motion.p>
                  </AnimatePresence>
                ) : promoError ? (
                  <p className="mt-2 text-xs font-medium text-blush-dark">
                    {t('cart.promoError')}
                  </p>
                ) : null}
              </div>

              <dl className="mt-6 flex flex-col gap-3 border-t border-ink/8 pt-6 text-sm">
                <div className="flex justify-between">
                  <dt className="font-light text-ink-soft">{t('cart.subtotal')}</dt>
                  <dd className="font-medium text-ink">{formatMoney(subtotal)}</dd>
                </div>
                {promo && (
                  <div className="flex justify-between text-emerald-700">
                    <dt className="font-light">{t('cart.discount')}</dt>
                    <dd className="font-medium">
                      -{formatMoney(discount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="font-light text-ink-soft">{t('cart.shipping')}</dt>
                  <dd className="font-medium text-ink">
                    {shipping === 0 ? (
                      <span className="text-emerald-700">{t('common.free')}</span>
                    ) : (
                      formatMoney(shipping)
                    )}
                  </dd>
                </div>
                {shippingSettings == null && (
                  <p className="text-xs font-light text-red-600">
                    Shipping settings not loaded — delivery fee may be incomplete.
                  </p>
                )}
                <div className="flex justify-between border-t border-ink/8 pt-4">
                  <dt className="font-medium text-ink">{t('cart.total')}</dt>
                  <dd className="font-display text-2xl text-ink">
                    {formatMoney(total)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleCheckout}
                className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
              >
                {t('cart.proceed')}
                <ArrowRight size={15} className="rtl:rotate-180" />
              </button>

              <p className="mt-4 text-center text-xs font-light text-muted">
                {t('cart.codNote')}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default CartPage
