import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ChevronRight,
  Clock,
  Package,
  PackageCheck,
  Truck,
  MapPin,
  CheckCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Banknote,
  Search,
  PackageSearch,
  Loader2,
} from 'lucide-react'
import Reveal from '../components/ui/Reveal'
import { useTranslation } from '../hooks/useTranslation'
import { formatMoney } from '../utils/money'

const FLOW = [
  { key: 'pending', Icon: Clock },
  { key: 'confirmed', Icon: CheckCheck },
  { key: 'preparing', Icon: Package },
  { key: 'packed', Icon: PackageCheck },
  { key: 'shipped', Icon: Truck },
  { key: 'outForDelivery', Icon: MapPin },
  { key: 'delivered', Icon: CheckCheck },
  { key: 'completed', Icon: CheckCircle2 },
]

const TERMINAL = {
  cancelled: { Icon: XCircle, tone: 'text-red-600 bg-red-50' },
  returned: { Icon: RotateCcw, tone: 'text-orange-600 bg-orange-50' },
  refunded: { Icon: Banknote, tone: 'text-slate-600 bg-slate-100' },
}

const STATUS_KEY = {
  pending: 'pending',
  confirmed: 'confirmed',
  preparing: 'preparing',
  packed: 'packed',
  shipped: 'shipped',
  out_for_delivery: 'outForDelivery',
  delivered: 'delivered',
  completed: 'completed',
  cancelled: 'cancelled',
  returned: 'returned',
  refunded: 'refunded',
}

const DAY = 86_400_000

function TrackOrderPage() {
  const { t, language } = useTranslation()
  const location = useLocation()

  const stateOrder = location.state?.orderNumber ?? ''
  const statePhone = location.state?.phone ?? ''
  const [query, setQuery] = useState(stateOrder)
  const [phone, setPhone] = useState(statePhone)
  const [result, setResult] = useState(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const locale =
    language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB'

  const fetchOrder = async (number, phoneNumber) => {
    const normalized = number.trim().toUpperCase()
    const normalizedPhone = phoneNumber.trim()
    if (!normalized) {
      setError(t('trackOrder.required'))
      setResult(null)
      setSearched(false)
      return
    }
    if (!normalizedPhone) {
      setError(t('trackOrder.phoneRequired'))
      setResult(null)
      setSearched(false)
      return
    }
    setError('')
    setLoading(true)
    try {
      const response = await fetch(
        `/api/orders/track/${encodeURIComponent(normalized)}?phone=${encodeURIComponent(normalizedPhone)}`,
      )
      if (!response.ok) throw new Error('not-found')
      const data = await response.json()
      setResult(data)
    } catch {
      setResult(null)
    } finally {
      setLoading(false)
      setSearched(true)
    }
  }

  useEffect(() => {
    if (stateOrder && statePhone) fetchOrder(stateOrder, statePhone)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSubmit = (event) => {
    event.preventDefault()
    fetchOrder(query, phone)
  }

  const formatDate = (date) =>
    date
      ? new Intl.DateTimeFormat(locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(new Date(date))
      : ''

  const status = result?.status ?? null
  const flowIndex = status ? FLOW.findIndex((step) => step.key === STATUS_KEY[status]) : -1
  const terminal = status ? TERMINAL[status] : null

  const timelineDates = {}
  if (result) {
    for (const entry of result.timeline ?? []) {
      const key = STATUS_KEY[entry.status]
      if (key && !timelineDates[key]) timelineDates[key] = entry.createdAt
    }
  }

  const expectedDate = result?.createdAt
    ? new Date(new Date(result.createdAt).getTime() + 4 * DAY)
    : null

  const paymentLabel =
    result?.paymentMethod === 'card'
      ? t('checkout.payCard')
      : t('checkout.payCod')

  return (
    <div className="bg-ivory">
      <div className="container-luxe py-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-light text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            {t('trackOrder.home')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <span className="text-ink">{t('trackOrder.title')}</span>
        </nav>

        <Reveal>
          <div className="mt-8 max-w-2xl">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('trackOrder.eyebrow')}
            </span>
            <h1 className="mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
              {t('trackOrder.title')}
            </h1>
            <p className="mt-4 text-base font-light leading-relaxed text-muted">
              {t('trackOrder.lead')}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form
            onSubmit={onSubmit}
            className="mt-10 rounded-[1.75rem] border border-ink/8 bg-white p-7 sm:p-9"
            noValidate
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex-1">
                <label
                  htmlFor="order-number"
                  className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink"
                >
                  {t('trackOrder.orderNumber')}
                </label>
                <input
                  id="order-number"
                  type="text"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    if (error) setError('')
                  }}
                  placeholder={t('trackOrder.placeholder')}
                  className="mt-1.5 h-13 w-full rounded-2xl border border-ink/15 bg-white px-4 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted focus:border-blush-dark"
                />
                {error ? (
                  <p className="mt-1.5 text-xs font-light text-blush-dark">
                    {error}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs font-light text-muted">
                    {t('trackOrder.hint')}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <label
                  htmlFor="track-phone"
                  className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink"
                >
                  {t('trackOrder.phoneLabel')}
                </label>
                <input
                  id="track-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value)
                    if (error) setError('')
                  }}
                  placeholder={t('trackOrder.phonePlaceholder')}
                  className="mt-1.5 h-13 w-full rounded-2xl border border-ink/15 bg-white px-4 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted focus:border-blush-dark"
                />
                {!error && (
                  <p className="mt-1.5 text-xs font-light text-muted">
                    {t('trackOrder.phoneHint')}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-13 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-8 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Search size={15} />
                )}
                {t('trackOrder.track')}
              </button>
            </div>
            <p className="mt-3 text-xs font-light text-muted">
              {t('trackOrder.secureNote')}
            </p>
          </form>
        </Reveal>

        {searched && result && !loading && (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <Reveal>
              <div className="rounded-[1.75rem] border border-ink/8 bg-white p-7 sm:p-9">
                <h2 className="font-display text-xl text-ink sm:text-2xl">
                  {t('trackOrder.summaryTitle')}
                </h2>
                <dl className="mt-6 flex flex-col gap-4 border-t border-ink/8 pt-6">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm font-light text-muted">
                      {t('trackOrder.orderNumberLabel')}
                    </dt>
                    <dd className="font-medium text-ink">
                      {result.orderNumber}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm font-light text-muted">
                      {t('trackOrder.placedOn', {
                        date: formatDate(result.createdAt),
                      })}
                    </dt>
                    <dd className="font-medium text-ink">
                      {result.quantity} · {formatMoney(Number(result.total))}
                    </dd>
                  </div>
                  {result.clientName && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-sm font-light text-muted">
                        {t('trackOrder.customer')}
                      </dt>
                      <dd className="text-right font-medium text-ink">
                        {result.clientName}
                      </dd>
                    </div>
                  )}
                  {result.clientPhone && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-sm font-light text-muted">
                        {t('trackOrder.phone')}
                      </dt>
                      <dd className="font-medium text-ink">
                        {result.clientPhone}
                      </dd>
                    </div>
                  )}
                  {result.address && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-sm font-light text-muted">
                        {t('trackOrder.address')}
                      </dt>
                      <dd className="text-right font-medium text-ink">
                        {result.address}
                        {result.commune ? ` · ${result.commune}` : ''}
                        {result.wilaya ? ` · ${result.wilaya}` : ''}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm font-light text-muted">
                      {t('trackOrder.delivery')}
                    </dt>
                    <dd className="text-right font-medium text-ink">
                      {result.commune
                        ? `${result.commune}${result.wilaya ? `, ${result.wilaya}` : ''}`
                        : '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm font-light text-muted">
                      {t('trackOrder.payment')}
                    </dt>
                    <dd className="text-right font-medium text-ink">
                      {paymentLabel}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-ink/8 pt-4">
                    <dt className="text-sm font-light text-muted">
                      {t('trackOrder.expected')}
                    </dt>
                    <dd className="font-display text-lg text-ink">
                      {formatDate(expectedDate) || '—'}
                    </dd>
                  </div>
                </dl>
                <Link
                  to="/shipping"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-blush-dark transition-colors hover:text-ink"
                >
                  {t('trackOrder.backToShipping')}
                  <ChevronRight size={14} className="rtl:rotate-180" />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="h-full rounded-[1.75rem] border border-ink/8 bg-white p-7 sm:p-9">
                <h2 className="font-display text-xl text-ink sm:text-2xl">
                  {t('trackOrder.timelineTitle')}
                </h2>

                {terminal ? (
                  <div
                    className={`mt-8 flex items-center gap-4 rounded-2xl p-6 ${terminal.tone}`}
                  >
                    <terminal.Icon size={28} />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {t(`trackOrder.${status}`)}
                      </p>
                      {timelineDates[status] && (
                        <p className="mt-0.5 text-xs font-light text-muted">
                          {formatDate(timelineDates[status])}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <ol className="mt-8 flex flex-col">
                    {FLOW.map(({ key, Icon }, index) => {
                      const isDone = index < flowIndex
                      const isCurrent = index === flowIndex
                      const isLast = index === FLOW.length - 1
                      const active = isDone || isCurrent
                      const stepDate = timelineDates[key]
                      return (
                        <li
                          key={key}
                          className={`relative flex gap-4 ${isLast ? '' : 'pb-9'}`}
                        >
                          {!isLast && (
                            <span
                              className={`absolute start-5 bottom-0 top-11 w-px ${
                                isDone ? 'bg-ink' : 'bg-ink/10'
                              }`}
                            />
                          )}
                          <span
                            className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
                              active
                                ? 'border-ink bg-ink text-ivory'
                                : 'border-ink/15 bg-white text-muted'
                            } ${isCurrent ? 'ring-4 ring-blush-soft' : ''}`}
                          >
                            <Icon size={17} />
                          </span>
                          <div className="pt-1.5">
                            <p
                              className={`text-sm font-medium ${
                                active ? 'text-ink' : 'text-muted'
                              }`}
                            >
                              {t(`trackOrder.${key}`)}
                            </p>
                            {stepDate && (
                              <p className="mt-0.5 text-xs font-light text-muted">
                                {formatDate(stepDate)}
                              </p>
                            )}
                            {isCurrent && (
                              <p className="mt-0.5 text-xs font-light text-blush-dark">
                                {t('trackOrder.expected')} ·{' '}
                                {formatDate(expectedDate)}
                              </p>
                            )}
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                )}
              </div>
            </Reveal>
          </div>
        )}

        {searched && !result && !loading && (
          <Reveal>
            <div className="mt-8 flex flex-col items-center gap-4 rounded-[1.75rem] border border-ink/8 bg-white p-10 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-ivory-deep text-blush-dark">
                <PackageSearch size={28} />
              </span>
              <h2 className="font-display text-2xl text-ink">
                {t('trackOrder.notFoundTitle')}
              </h2>
              <p className="max-w-md text-sm font-light leading-relaxed text-muted">
                {t('trackOrder.notFoundDesc')}
              </p>
              <p className="text-sm font-light text-ink-soft">
                {t('trackOrder.notFoundHelp')}{' '}
                <Link
                  to="/contact"
                  className="font-medium text-blush-dark underline underline-offset-4 transition-colors hover:text-ink"
                >
                  {t('trackOrder.contactLink')}
                </Link>
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  )
}

export default TrackOrderPage
