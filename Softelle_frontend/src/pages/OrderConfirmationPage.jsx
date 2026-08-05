import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Check,
  Package,
  Truck,
  Mail,
  ArrowRight,
} from 'lucide-react'
import { useTranslation } from '../hooks/useTranslation'
import { formatMoney } from '../utils/money'

function OrderConfirmationPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const order = location.state ?? {}

  const {
    orderNumber = 'SL-UNKNOWN',
    total = 0,
    itemCount = 0,
    deliveryLabel = t('confirmation.delivery'),
    paymentLabel = t('confirmation.payment'),
    name = 'Guest',
    email = '',
    phone = '',
    wilaya = '',
    commune = '',
    date = new Date().toISOString(),
  } = order

  return (
    <div className="container-luxe flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className="grid size-24 place-items-center rounded-full bg-emerald-100 text-emerald-700"
      >
        <Check size={44} strokeWidth={2.5} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 flex max-w-xl flex-col items-center gap-5"
      >
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
          {t('confirmation.thankYou', { name: name.split(' ')[0] })}
        </span>
        <h1 className="text-balance font-display text-4xl font-medium text-ink sm:text-5xl">
          {t('confirmation.confirmed')}
        </h1>
        <p className="text-base font-light leading-relaxed text-muted">
          {t('confirmation.desc', { email: email || t('confirmation.inbox') })}
        </p>

        <div className="mt-2 grid w-full gap-3 rounded-[1.75rem] border border-ink/8 bg-white p-7 text-left sm:grid-cols-2 rtl:text-right">
          <div className="flex items-center gap-3">
            <Package size={20} className="shrink-0 text-blush-dark" />
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                {t('confirmation.orderNumber')}
              </p>
              <p className="font-medium text-ink">{orderNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Mail size={20} className="shrink-0 text-blush-dark" />
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                {t('confirmation.items')}
              </p>
              <p className="font-medium text-ink">
                {itemCount} · {formatMoney(Number(total))}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck size={20} className="shrink-0 text-blush-dark" />
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                {t('confirmation.delivery')}
              </p>
              <p className="font-medium text-ink">{deliveryLabel}</p>
              {wilaya && (
                <p className="text-xs font-light text-muted">
                  {wilaya}
                  {commune ? ` · ${commune}` : ''}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Package size={20} className="shrink-0 text-blush-dark" />
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                {t('confirmation.payment')}
              </p>
              <p className="font-medium text-ink">{paymentLabel}</p>
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/shop"
            className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-ink px-9 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
          >
            {t('confirmation.continueShopping')}
            <ArrowRight size={15} className="rtl:rotate-180" />
          </Link>
          <Link
            to="/track-order"
            state={{
              orderNumber,
              phone,
              itemCount,
              total,
              deliveryLabel,
              paymentLabel,
              date,
            }}
            className="inline-flex h-14 items-center justify-center rounded-full border border-ink/25 px-9 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory"
          >
            {t('confirmation.trackOrder')}
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

export default OrderConfirmationPage
