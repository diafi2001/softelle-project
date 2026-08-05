import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ChevronRight,
  Home,
  MapPin,
  Banknote,
  CreditCard,
  ShoppingBag,
  ShieldCheck,
  TicketPercent,
  Loader2,
} from 'lucide-react'
import Field from '../components/ui/Field'
import {
  useCartStore,
  selectSubtotal,
} from '../store/cartStore'
import { WILAYAS } from '../constants/wilayas'
import { colorName } from '../constants/colors'
import { useAuthStore, selectCurrentUser } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import { useTranslation } from '../hooks/useTranslation'
import { formatMoney } from '../utils/money'
import { getShippingSettings, getWilayaShipping } from '../utils/shipping'

function buildSchema(t) {
  return z
    .object({
      firstName: z.string().min(1, t('checkout.placeFirstName')),
      lastName: z.string().min(1, t('checkout.placeLastName')),
      phone: z.string().min(9, t('checkout.placePhone')),
      wilaya: z.string().min(1, t('checkout.placeWilaya')),
      commune: z.string().min(1, t('checkout.placeCommune')),
      address: z.string().min(3, t('checkout.placeAddress')),
      email: z
        .string()
        .email(t('checkout.invalidEmail'))
        .optional()
        .or(z.literal('')),
      delivery: z.enum(['home', 'commune']),
      payment: z.enum(['cod', 'card']),
      cardName: z.string().optional(),
      cardNumber: z.string().optional(),
      cardExpiry: z.string().optional(),
      cardCvc: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.payment !== 'card') return
      if (!data.cardName || data.cardName.trim().length < 3) {
        ctx.addIssue({
          code: 'custom',
          path: ['cardName'],
          message: t('checkout.placeCardName'),
        })
      }
      if (!/^\d{15,16}$/.test((data.cardNumber ?? '').replace(/\s/g, ''))) {
        ctx.addIssue({
          code: 'custom',
          path: ['cardNumber'],
          message: t('checkout.placeCardNumber'),
        })
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.cardExpiry ?? '')) {
        ctx.addIssue({
          code: 'custom',
          path: ['cardExpiry'],
          message: t('checkout.placeCardExpiry'),
        })
      }
      if (!/^\d{3,4}$/.test(data.cardCvc ?? '')) {
        ctx.addIssue({
          code: 'custom',
          path: ['cardCvc'],
          message: t('checkout.placeCardCvc'),
        })
      }
    })
}

function RadioCard({ register, name, value, active, disabled, children }) {
  return (
    <label
      className={`flex items-start gap-4 rounded-2xl border p-5 transition-all duration-300 ${
        disabled
          ? 'cursor-not-allowed border-ink/8 bg-white/40 opacity-60'
          : active
            ? 'cursor-pointer border-ink bg-white shadow-card'
            : 'cursor-pointer border-ink/12 bg-white/60 hover:border-ink/30'
      }`}
    >
      <input
        type="radio"
        value={value}
        disabled={disabled}
        {...register(name)}
        className="sr-only"
      />
      <span
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${
          active ? 'border-blush-dark' : 'border-ink/25'
        }`}
      >
        <span
          className={`size-2.5 rounded-full bg-blush-dark transition-transform ${
            active ? 'scale-100' : 'scale-0'
          }`}
        />
      </span>
      {children}
    </label>
  )
}

function SectionTitle({ step, title }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid size-8 place-items-center rounded-full bg-ink font-display text-sm text-ivory">
        {step}
      </span>
      <h2 className="font-display text-xl text-ink sm:text-2xl">{title}</h2>
    </div>
  )
}

function CheckoutPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const directOrder = location.state?.directOrder ?? null

  const cartItems = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  const promo = useCartStore((state) => state.promo)
  const persistedCoupon = useCartStore((state) => state.coupon)
  const persistCoupon = useCartStore((state) => state.setCoupon)
  const removePersistedCoupon = useCartStore((state) => state.removeCoupon)
  const cartSubtotal = useCartStore(selectSubtotal)
  const currentUser = useAuthStore(selectCurrentUser)
  const addOrder = useAuthStore((state) => state.addOrder)
  const showToast = useToastStore((state) => state.show)
  const [submitting, setSubmitting] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [coupon, setCoupon] = useState(persistedCoupon)
  const [couponError, setCouponError] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)

  const directItem = directOrder
    ? {
        key: `${directOrder.product.id}-${directOrder.size}-${directOrder.color}`,
        id: directOrder.product.id,
        name: directOrder.product.name,
        category: directOrder.product.category,
        price: directOrder.product.price,
        oldPrice: directOrder.product.oldPrice,
        image: directOrder.product.image,
        size: directOrder.size,
        color: directOrder.color,
        quantity: directOrder.quantity,
      }
    : null

  const summaryItems = directItem ? [directItem] : cartItems
  const subtotal = directItem
    ? directItem.price * directItem.quantity
    : cartSubtotal

  const schema = useMemo(() => buildSchema(t), [t])
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      delivery: 'home',
      payment: 'cod',
      firstName: currentUser?.firstName ?? '',
      lastName: currentUser?.lastName ?? '',
      phone: currentUser?.phone ?? '',
      email: currentUser?.email ?? '',
    },
  })

  const delivery = watch('delivery')
  const payment = watch('payment')
  const selectedWilaya = watch('wilaya')

  const [wilayas, setWilayas] = useState(WILAYAS)
  const [communes, setCommunes] = useState([])
  const [communesLoading, setCommunesLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch('/api/wilayas')
      .then((response) => {
        if (!response.ok) throw new Error('wilayas')
        return response.json()
      })
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setWilayas(
            data.map((wilaya) => ({
              code: wilaya.id,
              name: wilaya.name,
              arName: wilaya.arName,
            })),
          )
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  const selectedWilayaCode = wilayas.find(
    (wilaya) =>
      wilaya.name === selectedWilaya || String(wilaya.code) === String(selectedWilaya),
  )?.code

  useEffect(() => {
    let cancelled = false
    if (selectedWilayaCode === undefined) {
      setCommunes([])
      return undefined
    }
    setCommunesLoading(true)
    fetch(`/api/wilayas/${selectedWilayaCode}/communes`)
      .then((response) => {
        if (!response.ok) throw new Error('communes')
        return response.json()
      })
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setCommunes(data)
      })
      .catch(() => {
        if (!cancelled) setCommunes([])
      })
      .finally(() => {
        if (!cancelled) setCommunesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedWilayaCode])

  const shippingSettings = getShippingSettings()
  const wilayaShipping = getWilayaShipping(selectedWilaya)

  const promoDiscount = promo ? subtotal * promo : 0
  const discount = coupon ? coupon.discount : promoDiscount
  const settingsLoaded = shippingSettings != null
  const effectiveDelivery =
    delivery === 'commune' && wilayaShipping?.communeEnabled === false
      ? 'home'
      : delivery
  const freeShipping =
    settingsLoaded &&
    effectiveDelivery === 'home' &&
    subtotal - discount >= shippingSettings.freeThreshold
  const shipping =
    !settingsLoaded
      ? 0
      : effectiveDelivery === 'commune'
        ? wilayaShipping?.communeFee ?? 0
        : freeShipping
          ? 0
          : wilayaShipping?.homeFee ?? 0
  const total = subtotal - discount + shipping

  const deliveryOptions = [
    {
      value: 'home',
      label: t('checkout.deliveryHome'),
      description: t('checkout.deliveryHomeDesc', {
        days: shippingSettings?.homeDays ?? '—',
      }),
      price: t('checkout.deliveryHomePrice', {
        threshold: settingsLoaded
          ? formatMoney(shippingSettings.freeThreshold, undefined, { digits: 0 })
          : '—',
        fee: formatMoney(wilayaShipping?.homeFee ?? 0),
      }),
      disabled: !settingsLoaded || wilayaShipping?.homeEnabled === false,
      Icon: Home,
    },
    {
      value: 'commune',
      label: t('checkout.deliveryCommune'),
      description: t('checkout.deliveryCommuneDesc', {
        days: shippingSettings?.communeDays ?? '—',
      }),
      price: formatMoney(wilayaShipping?.communeFee ?? 0),
      disabled: !settingsLoaded || wilayaShipping?.communeEnabled === false,
      Icon: MapPin,
    },
  ]

  const paymentOptions = [
    {
      value: 'cod',
      label: t('checkout.payCod'),
      description: t('checkout.payCodDesc'),
      Icon: Banknote,
    },
    {
      value: 'card',
      label: t('checkout.payCard'),
      description: t('checkout.payCardDesc'),
      Icon: CreditCard,
    },
  ]

  const applyCoupon = async () => {
    const code = couponCode.trim()
    if (!code) return
    setCouponLoading(true)
    setCouponError('')
    try {
      const response = await fetch(
        `/api/coupons/validate/${encodeURIComponent(code)}?subtotal=${subtotal}`,
      )
      const data = response.ok ? await response.json() : null
      if (data?.valid) {
        setCoupon({ code: data.code, discount: Number(data.discount ?? 0) })
        persistCoupon({ code: data.code, discount: Number(data.discount ?? 0) })
      } else {
        setCoupon(null)
        removePersistedCoupon()
        setCouponError(data?.message ?? t('checkout.couponInvalid'))
      }
    } catch {
      setCoupon(null)
      removePersistedCoupon()
      setCouponError(t('checkout.couponInvalid'))
    } finally {
      setCouponLoading(false)
    }
  }

  const removeCoupon = () => {
    setCoupon(null)
    setCouponCode('')
    setCouponError('')
    removePersistedCoupon()
  }

  const onSubmit = async (data) => {
    if (submitting) return
    const numericItems = summaryItems
      .map((item) => ({
        productId: Number(item.id),
        quantity: item.quantity,
        color: item.color,
        size: item.size,
      }))
      .filter((item) => Number.isFinite(item.productId))
    if (numericItems.length === 0) {
      showToast(t('checkout.orderError'))
      return
    }
    const communeId = communes.find((c) => c.name === data.commune)?.id

    setSubmitting(true)
    try {
      const guestResponse = await fetch('/api/clients/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email || undefined,
          phone: data.phone,
        }),
      })
      if (!guestResponse.ok) {
        throw new Error('guest')
      }
      const guest = await guestResponse.json()

      if (communeId == null) {
        throw new Error('commune')
      }

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: guest.id,
          communeId,
          address: data.address,
          phone: data.phone,
          paymentMethod: data.payment,
          source: 'store',
          couponCode: coupon?.code,
          items: numericItems,
        }),
      })
      if (!orderResponse.ok) {
        throw new Error('order')
      }
      const order = await orderResponse.json()

      const deliveryLabel = deliveryOptions.find(
        (option) => option.value === delivery,
      ).label
      const paymentLabel = paymentOptions.find(
        (option) => option.value === payment,
      ).label

      if (currentUser) {
        addOrder({
          orderNumber: order.orderNumber,
          total: order.total,
          itemCount: order.quantity,
          deliveryLabel,
          paymentLabel,
          date: order.createdAt ?? new Date().toISOString(),
        })
      }
      navigate('/order-confirmation', {
        state: {
          orderNumber: order.orderNumber,
          total: order.total,
          itemCount: order.quantity,
          deliveryLabel,
          paymentLabel,
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          phone: data.phone,
          wilaya: data.wilaya,
          commune: data.commune,
          date: order.createdAt ?? new Date().toISOString(),
        },
      })
      if (!directItem) clearCart()
    } catch {
      showToast(t('checkout.orderError'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!directItem && cartItems.length === 0) {
    return (
      <div className="container-luxe flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-ivory-deep text-blush-dark">
          <ShoppingBag size={32} />
        </div>
        <h1 className="font-display text-4xl font-medium text-ink">
          {t('checkout.nothingTitle')}
        </h1>
        <p className="max-w-md text-base font-light leading-relaxed text-muted">
          {t('checkout.nothingDesc')}
        </p>
        <Link
          to="/shop"
          className="mt-2 rounded-full bg-ink px-9 py-4 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
        >
          {t('checkout.explore')}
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
            {t('checkout.breadcrumbHome')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          {directItem ? (
            <Link to={`/product/${directItem.id}`} className="transition-colors hover:text-ink">
              {directItem.name}
            </Link>
          ) : (
            <Link to="/cart" className="transition-colors hover:text-ink">
              {t('checkout.cart')}
            </Link>
          )}
          <ChevronRight size={13} className="rtl:rotate-180" />
          <span className="text-ink">{t('checkout.order')}</span>
        </nav>

        <h1 className="mt-6 font-display text-4xl font-medium text-ink sm:text-5xl">
          {t('checkout.order')}
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]"
        >
          <div className="flex min-w-0 flex-col gap-10">
            <section>
              <SectionTitle step={1} title={t('checkout.customerInfo')} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label={t('checkout.firstName')}
                  placeholder="Amelia"
                  error={errors.firstName?.message}
                  {...register('firstName')}
                />
                <Field
                  label={t('checkout.lastName')}
                  placeholder="Durand"
                  error={errors.lastName?.message}
                  {...register('lastName')}
                />
                <Field
                  label={t('checkout.phone')}
                  type="tel"
                  placeholder="0550 12 34 56"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <Field
                  label={t('checkout.wilaya')}
                  as="select"
                  error={errors.wilaya?.message}
                  {...register('wilaya')}
                >
                  <option value="">{t('checkout.selectWilaya')}</option>
                  {wilayas.map((wilaya) => (
                    <option key={wilaya.code} value={wilaya.name}>
                      {wilaya.code} — {wilaya.name}
                    </option>
                  ))}
                </Field>
                <Field
                  label={t('checkout.commune')}
                  as="select"
                  error={errors.commune?.message}
                  disabled={!selectedWilaya || communesLoading || communes.length === 0}
                  {...register('commune')}
                >
                  <option value="">
                    {communesLoading
                      ? t('checkout.communesLoading')
                      : t('checkout.selectCommune')}
                  </option>
                  {communes.map((commune) => (
                    <option key={commune.id} value={commune.name}>
                      {commune.postCode ? `${commune.postCode} · ` : ''}
                      {commune.name}
                      {commune.arName ? ` (${commune.arName})` : ''}
                    </option>
                  ))}
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    label={t('checkout.detailedAddress')}
                    placeholder="N° de rue, cité, bâtiment…"
                    error={errors.address?.message}
                    {...register('address')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Field
                    label={t('checkout.email')}
                    type="email"
                    placeholder="vous@exemple.com"
                    error={errors.email?.message}
                    {...register('email')}
                  />
                </div>
              </div>
            </section>

            <section>
              <SectionTitle step={2} title={t('checkout.delivery')} />
              {!settingsLoaded && (
                <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-xs font-light text-red-700">
                  Shipping settings could not be loaded from the server — delivery
                  options are disabled until they load. If this persists, check the
                  API connection.
                </p>
              )}
              <div className="flex flex-col gap-3">
                {deliveryOptions.map((option) => (
                  <RadioCard
                    key={option.value}
                    register={register}
                    name="delivery"
                    value={option.value}
                    active={delivery === option.value}
                    disabled={option.disabled}
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <option.Icon
                          size={20}
                          className={
                            delivery === option.value
                              ? 'text-blush-dark'
                              : 'text-muted'
                          }
                        />
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {option.label}
                          </p>
                          <p className="text-xs font-light text-muted">
                            {option.description}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-ink">
                        {option.price}
                      </span>
                    </div>
                  </RadioCard>
                ))}
              </div>
            </section>

            <section>
              <SectionTitle step={3} title={t('checkout.payment')} />
              <div className="flex flex-col gap-3">
                {paymentOptions.map((option) => (
                  <RadioCard
                    key={option.value}
                    register={register}
                    name="payment"
                    value={option.value}
                    active={payment === option.value}
                  >
                    <div className="flex w-full items-center gap-3">
                      <option.Icon
                        size={20}
                        className={
                          payment === option.value
                            ? 'text-blush-dark'
                            : 'text-muted'
                        }
                      />
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {option.label}
                        </p>
                        <p className="text-xs font-light text-muted">
                          {option.description}
                        </p>
                      </div>
                    </div>
                  </RadioCard>
                ))}

                {payment === 'card' && (
                  <div className="grid gap-4 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field
                        label={t('checkout.cardName')}
                        placeholder="AMELIA DURAND"
                        error={errors.cardName?.message}
                        {...register('cardName')}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        label={t('checkout.cardNumber')}
                        placeholder="4242 4242 4242 4242"
                        inputMode="numeric"
                        error={errors.cardNumber?.message}
                        {...register('cardNumber')}
                      />
                    </div>
                    <Field
                      label={t('checkout.cardExpiry')}
                      placeholder="MM/AA"
                      error={errors.cardExpiry?.message}
                      {...register('cardExpiry')}
                    />
                    <Field
                      label={t('checkout.cardCvc')}
                      placeholder="123"
                      inputMode="numeric"
                      error={errors.cardCvc?.message}
                      {...register('cardCvc')}
                    />
                    <p className="flex items-center gap-2 text-xs font-light text-muted sm:col-span-2">
                      <ShieldCheck size={15} className="text-emerald-700" />
                      {t('checkout.cardSecure')}
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.75rem] border border-ink/8 bg-white p-7">
              <h2 className="font-display text-xl text-ink">
                {directItem ? t('checkout.yourOrder') : t('checkout.summary')}
              </h2>

              <ul className="mt-5 flex max-h-72 flex-col gap-4 overflow-y-auto">
                {summaryItems.map((item) => (
                  <li key={item.key} className="flex items-center gap-4">
                    <div className="relative shrink-0 overflow-hidden rounded-xl bg-ivory-deep">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-14 object-cover"
                      />
                      <span className="absolute -top-0 -right-0 grid size-5 place-items-center rounded-bl-xl bg-ink text-[0.6rem] font-medium text-ivory">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{item.name}</p>
                      <p className="text-xs font-light text-muted">
                        {item.size} · {t(`colors.${colorName(item.color)}`)}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-ink">
                      {formatMoney(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {directItem && (
                <p className="mt-4 rounded-2xl bg-ivory-deep/60 p-3.5 text-xs font-light text-ink-soft">
                  {t('checkout.quickBuy')}
                </p>
              )}

              <div className="mt-5 border-t border-ink/8 pt-5">
                <label
                  htmlFor="coupon-code"
                  className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-ink"
                >
                  <TicketPercent size={14} className="text-blush-dark" />
                  {t('checkout.coupon')}
                </label>
                {coupon ? (
                  <div className="mt-2 flex items-center justify-between rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm">
                    <span className="flex items-center gap-2 font-medium text-emerald-700">
                      {coupon.code}
                      <span className="text-xs font-light">
                        −{formatMoney(coupon.discount)}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs font-medium text-emerald-700 underline underline-offset-2 transition-colors hover:text-ink"
                    >
                      {t('checkout.removeCoupon')}
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <input
                      id="coupon-code"
                      type="text"
                      value={couponCode}
                      onChange={(event) => {
                        setCouponCode(event.target.value)
                        if (couponError) setCouponError('')
                      }}
                      placeholder={t('checkout.couponPlaceholder')}
                      className="h-11 min-w-0 flex-1 rounded-full border border-ink/15 bg-ivory px-4 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted focus:border-blush-dark"
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="inline-flex h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-xs font-medium uppercase tracking-[0.14em] text-ivory transition-colors duration-300 hover:bg-blush-dark disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {couponLoading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        t('checkout.applyCoupon')
                      )}
                    </button>
                  </div>
                )}
                {couponError && (
                  <p className="mt-2 text-xs font-medium text-blush-dark">
                    {couponError}
                  </p>
                )}
              </div>

              <dl className="mt-6 flex flex-col gap-3 border-t border-ink/8 pt-6 text-sm">
                <div className="flex justify-between">
                  <dt className="font-light text-ink-soft">{t('checkout.subtotal')}</dt>
                  <dd className="font-medium text-ink">{formatMoney(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt className="font-light">{t('checkout.discount')}</dt>
                    <dd className="font-medium">-{formatMoney(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="font-light text-ink-soft">{t('checkout.shipping')}</dt>
                  <dd className="font-medium text-ink">
                    {shipping === 0 ? (
                      <span className="text-emerald-700">{t('checkout.free')}</span>
                    ) : (
                      formatMoney(shipping)
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-ink/8 pt-4">
                  <dt className="font-medium text-ink">{t('checkout.total')}</dt>
                  <dd className="font-display text-2xl text-ink">
                    {formatMoney(total)}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={submitting || !settingsLoaded}
                className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? t('checkout.placingOrder')
                  : directItem
                    ? t('checkout.orderNow')
                    : t('checkout.placeOrder')}{' '}
                · {formatMoney(total)}
              </button>

              <p className="mt-4 flex items-center justify-center gap-2 text-xs font-light text-muted">
                <ShieldCheck size={15} className="text-emerald-700" />
                {t('checkout.codAvailable')}
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}

export default CheckoutPage
