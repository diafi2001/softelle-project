import { motion } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'

function StickyBuyPanel({
  price,
  oldPrice,
  selected,
  onAddToCart,
  onBuyNow,
  added,
}) {
  const { t } = useTranslation()

  return (
    <motion.div
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      transition={{ type: 'tween', duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 bottom-14 z-40 border-t border-ink/8 bg-ivory/95 px-5 py-3 backdrop-blur-md lg:hidden"
    >
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-medium text-ink">${price}.00</span>
            {oldPrice && (
              <span className="text-sm text-muted line-through">
                ${oldPrice}.00
              </span>
            )}
          </div>
          <p className="truncate text-xs font-light text-muted">
            {selected ? selected : t('product.selectSize')}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddToCart}
          disabled={!selected}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-xs font-medium uppercase tracking-[0.14em] text-ivory transition-colors duration-300 hover:bg-blush-dark disabled:opacity-40"
        >
          <ShoppingBag size={15} />
          {added ? t('product.addedToBag') : t('product.addToBag')}
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          disabled={!selected}
          className="h-12 rounded-full border border-ink/25 px-5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory disabled:opacity-40"
        >
          {t('product.buyNow')}
        </button>
      </div>
    </motion.div>
  )
}

export default StickyBuyPanel
