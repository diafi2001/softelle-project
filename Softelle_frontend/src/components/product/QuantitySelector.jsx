import { Minus, Plus } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'

function QuantitySelector({ value, onChange, max = 10 }) {
  const { t } = useTranslation()
  const clamp = (next) => Math.max(1, Math.min(max, next))

  return (
    <div className="inline-flex h-13 items-center rounded-full border border-ink/15 bg-white">
      <button
        type="button"
        aria-label={t('product.decreaseQty')}
        disabled={value <= 1}
        onClick={() => onChange(clamp(value - 1))}
        className="grid h-13 w-12 place-items-center rounded-full text-ink transition-colors hover:text-blush-dark disabled:opacity-30"
      >
        <Minus size={16} />
      </button>
      <span className="w-10 text-center text-sm font-medium text-ink">
        {value}
      </span>
      <button
        type="button"
        aria-label={t('product.increaseQty')}
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1))}
        className="grid h-13 w-12 place-items-center rounded-full text-ink transition-colors hover:text-blush-dark disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
    </div>
  )
}

export default QuantitySelector
