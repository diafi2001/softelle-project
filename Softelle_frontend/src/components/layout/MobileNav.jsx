import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { NAV_LINKS } from '../../constants/navigation'
import { useTranslation } from '../../hooks/useTranslation'
import { formatMoney } from '../../utils/money'
import { usePublicSettingsStore, selectPublicSettings } from '../../store/settingsStore'
import LanguageSwitcher from '../ui/LanguageSwitcher'

const LINK_KEYS = {
  'New In': 'nav.newIn',
  Sleepwear: 'nav.sleepwear',
  Robes: 'nav.robes',
  Loungewear: 'nav.loungewear',
  Sale: 'nav.sale',
}

function MobileNav({ open, onClose }) {
  const { t, dir } = useTranslation()
  const shipping = usePublicSettingsStore(selectPublicSettings)?.shipping
  const threshold = shipping
    ? formatMoney(shipping.freeThreshold, undefined, { digits: 0 })
    : null

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  const isRtl = dir === 'rtl'
  const asideInitial = isRtl ? { x: '100%' } : { x: '-100%' }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className={`fixed inset-y-0 z-50 flex w-80 max-w-[85vw] flex-col bg-ivory p-6 ${
              isRtl ? 'right-0' : 'left-0'
            }`}
            initial={asideInitial}
            animate={{ x: 0 }}
            exit={asideInitial}
            transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xl tracking-[0.22em] text-ink">
                SOFTELLE
              </span>
              <div className="flex items-center gap-2">
                <div className="lg:hidden">
                  <LanguageSwitcher />
                </div>
                <button
                  type="button"
                  aria-label={t('nav.closeMenu')}
                  onClick={onClose}
                  className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory-deep"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <nav className="mt-10 flex flex-col gap-1">
              {NAV_LINKS.map((link, index) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: isRtl ? 16 : -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + index * 0.06 }}
                >
                  <Link
                    to={link.href}
                    onClick={onClose}
                    className="block border-b border-ink/8 py-4 font-display text-2xl text-ink transition-colors hover:text-blush-dark"
                  >
                    {t(LINK_KEYS[link.label])}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="mt-auto pt-8 text-sm font-light text-muted">
              {threshold && (
                <p className="text-[0.7rem] uppercase tracking-[0.24em]">
                  {t('nav.freeShipping', { threshold })}
                </p>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

export default MobileNav
