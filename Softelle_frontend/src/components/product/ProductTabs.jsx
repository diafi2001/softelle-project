import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTranslation } from '../../hooks/useTranslation'

const TAB_KEYS = [
  'product.tabDescription',
  'product.tabDetails',
  'product.tabShipping',
]

function ProductTabs({ description, category }) {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className="flex gap-8 border-b border-ink/10">
        {TAB_KEYS.map((key, index) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(index)}
            className={`relative pb-4 text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
              active === index ? 'text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            {t(key)}
            {active === index && (
              <motion.span
                layoutId="product-tab"
                className="absolute inset-x-0 -bottom-px h-0.5 bg-blush-dark"
              />
            )}
          </button>
        ))}
      </div>

      <div className="pt-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl space-y-4 text-sm font-light leading-relaxed text-ink-soft"
          >
            {active === 0 && (
              <>
                <p>{description}</p>
                <p>{t('product.tabDescriptionLine', { category })}</p>
              </>
            )}
            {active === 1 && (
              <ul className="list-disc space-y-2 ps-5">
                <li>{t('product.tabCareLine1')}</li>
                <li>{t('product.tabCareLine2')}</li>
                <li>{t('product.tabCareLine3')}</li>
                <li>{t('product.tabCareLine4')}</li>
              </ul>
            )}
            {active === 2 && (
              <ul className="list-disc space-y-2 ps-5">
                <li>{t('product.tabShippingLine1')}</li>
                <li>{t('product.tabShippingLine2')}</li>
                <li>{t('product.tabShippingLine3')}</li>
                <li>{t('product.tabShippingLine4')}</li>
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default ProductTabs