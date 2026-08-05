import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { SIZE_GUIDE } from '../../data/reviews'
import { useTranslation } from '../../hooks/useTranslation'

function SizeGuideModal({ open, onClose }) {
  const { t } = useTranslation()

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <div className="fixed inset-0 z-[60] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={t('product.sizeGuideTitle')}>
            <motion.div
              className="w-full max-w-lg rounded-[2rem] bg-ivory p-7 shadow-lift sm:p-9"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-2xl text-ink">
                    {t('product.sizeGuideTitle')}
                  </h2>
                  <p className="mt-1 text-sm font-light text-muted">
                    {t('product.sizeGuideSubtitle')}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={t('product.close')}
                  onClick={onClose}
                  className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory-deep"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-ink text-ivory">
                      <th className="px-4 py-3 text-start text-xs font-medium uppercase tracking-[0.16em]">{t('product.sizeCol')}</th>
                      <th className="px-4 py-3 text-start text-xs font-medium uppercase tracking-[0.16em]">{t('product.bustCol')}</th>
                      <th className="px-4 py-3 text-start text-xs font-medium uppercase tracking-[0.16em]">{t('product.waistCol')}</th>
                      <th className="px-4 py-3 text-start text-xs font-medium uppercase tracking-[0.16em]">{t('product.hipsCol')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_GUIDE.map((row, index) => (
                      <tr
                        key={row.size}
                        className={index % 2 ? 'bg-ivory-deep/60' : 'bg-white'}
                      >
                        <td className="px-4 py-3 font-medium text-ink">{row.size}</td>
                        <td className="px-4 py-3 font-light text-ink-soft">{row.bust}</td>
                        <td className="px-4 py-3 font-light text-ink-soft">{row.waist}</td>
                        <td className="px-4 py-3 font-light text-ink-soft">{row.hips}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-5 text-xs font-light leading-relaxed text-muted">
                {t('product.sizeGuideNote')}
              </p>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

export default SizeGuideModal
