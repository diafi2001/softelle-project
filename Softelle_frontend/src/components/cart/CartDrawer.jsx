import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X, Trash2, Minus, Plus, ShoppingBag } from 'lucide-react'
import {
  useCartStore,
  selectSubtotal,
} from '../../store/cartStore'
import { useUiStore } from '../../store/uiStore'
import { colorName } from '../../constants/colors'
import { useTranslation } from '../../hooks/useTranslation'
import { formatMoney } from '../../utils/money'
import { usePublicSettingsStore, selectPublicSettings } from '../../store/settingsStore'

const CATEGORY_KEYS = {
  Sleepwear: 'home.catSleep',
  Pajamas: 'home.catPajamas',
  Robes: 'home.catRobes',
  Loungewear: 'home.catLounge',
}

function CartDrawer() {
  const { t, dir } = useTranslation()
  const open = useUiStore((state) => state.cartOpen)
  const closeCart = useUiStore((state) => state.closeCart)
  const items = useCartStore((state) => state.items)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const subtotal = useCartStore(selectSubtotal)

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const shipping = usePublicSettingsStore(selectPublicSettings)?.shipping
  const freeThreshold = shipping?.freeThreshold ?? null
  const remaining = freeThreshold == null ? null : freeThreshold - subtotal
  const fromRight = dir === 'ltr'

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className={`fixed inset-y-0 z-50 flex w-full max-w-md flex-col bg-ivory ${
              fromRight ? 'right-0' : 'left-0'
            }`}
            initial={{ x: fromRight ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: fromRight ? '100%' : '-100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-label={t('cart.shoppingBag')}
          >
            <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
              <h2 className="font-display text-xl text-ink">{t('cart.yourBag')}</h2>
              <button
                type="button"
                aria-label={t('cart.closeBag')}
                onClick={closeCart}
                className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory-deep"
              >
                <X size={20} />
              </button>
            </div>

            {remaining > 0 && itemCount > 0 && (
              <div className="border-b border-ink/8 bg-ivory-deep/60 px-6 py-4">
                <p className="text-xs font-light text-ink-soft">
                  {t('cart.awayFromShipping', {
                    amount: formatMoney(remaining),
                  })}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                  <motion.div
                    className="h-full rounded-full bg-blush-dark"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(100, (subtotal / freeThreshold) * 100)}%`,
                    }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            )}

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                <div className="grid size-16 place-items-center rounded-full bg-ivory-deep text-blush-dark">
                  <ShoppingBag size={26} />
                </div>
                <div>
                  <p className="font-display text-xl text-ink">{t('cart.emptyTitle')}</p>
                  <p className="mt-1 text-sm font-light text-muted">
                    {t('cart.emptyDesc')}
                  </p>
                </div>
                <Link
                  to="/shop"
                  onClick={closeCart}
                  className="rounded-full bg-ink px-8 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-blush-dark"
                >
                  {t('cart.startShopping')}
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  <ul className="flex flex-col gap-6">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4">
                        <Link
                          to={`/product/${item.id}`}
                          onClick={closeCart}
                          className="shrink-0 overflow-hidden rounded-2xl bg-ivory-deep"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-28 w-22 object-cover"
                          />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[0.6rem] font-medium uppercase tracking-[0.18em] text-muted">
                                {t(CATEGORY_KEYS[item.category] ?? item.category)}
                              </span>
                              <Link
                                to={`/product/${item.id}`}
                                onClick={closeCart}
                                className="mt-0.5 block truncate font-display text-base text-ink transition-colors hover:text-blush-dark"
                              >
                                {item.name}
                              </Link>
                              <p className="mt-0.5 text-xs font-light text-muted">
                                {item.size} · {t(`colors.${colorName(item.color)}`)}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`${t('cart.remove')} ${item.name}`}
                              onClick={() => removeItem(item.key)}
                              className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-ivory-deep hover:text-ink"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="inline-flex items-center rounded-full border border-ink/15">
                              <button
                                type="button"
                                aria-label={t('product.decreaseQty')}
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                className="grid size-8 place-items-center text-ink transition-colors hover:text-blush-dark"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="w-7 text-center text-xs font-medium text-ink">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={t('product.increaseQty')}
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                className="grid size-8 place-items-center text-ink transition-colors hover:text-blush-dark"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              {item.oldPrice && (
                                <span className="text-xs text-muted line-through">
                                  {formatMoney(item.oldPrice)}
                                </span>
                              )}
                              <span className="text-sm font-medium text-ink">
                                {formatMoney(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-ink/8 px-6 py-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-light text-ink-soft">{t('cart.subtotal')}</span>
                    <span className="font-display text-xl text-ink">
                      {formatMoney(subtotal)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-light text-muted">
                    {t('cart.taxesNote')}
                  </p>
                  <div className="mt-4 grid gap-2.5">
                    <Link
                      to="/checkout"
                      onClick={closeCart}
                      className="inline-flex h-13 items-center justify-center rounded-full bg-ink text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-blush-dark"
                    >
                      {t('cart.checkout')}
                    </Link>
                    <Link
                      to="/cart"
                      onClick={closeCart}
                      className="inline-flex h-13 items-center justify-center rounded-full border border-ink/25 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-ivory"
                    >
                      {t('cart.viewBag', { count: itemCount })}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

export default CartDrawer
