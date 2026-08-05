import { Link } from 'react-router-dom'
import {
  ChevronRight,
  Truck,
  Sparkles,
  RotateCcw,
  Home,
  MapPin,
  Banknote,
  Package,
  Check,
} from 'lucide-react'
import Reveal from '../components/ui/Reveal'
import { useTranslation } from '../hooks/useTranslation'

function ShippingPage() {
  const { t } = useTranslation()

  const highlights = [
    {
      Icon: Truck,
      title: t('shipping.dispatchTitle'),
      desc: t('shipping.dispatchDesc'),
    },
    {
      Icon: Sparkles,
      title: t('shipping.freeTitle'),
      desc: t('shipping.freeDesc'),
    },
    {
      Icon: RotateCcw,
      title: t('shipping.returnsTitle'),
      desc: t('shipping.returnsDesc'),
    },
  ]

  const options = [
    {
      Icon: Home,
      title: t('shipping.homeTitle'),
      desc: t('shipping.homeDesc'),
      price: t('shipping.homePrice'),
    },
    {
      Icon: MapPin,
      title: t('shipping.communeTitle'),
      desc: t('shipping.communeDesc'),
      price: t('shipping.communePrice'),
    },
  ]

  const goodToKnow = [
    { title: t('shipping.g1Title'), desc: t('shipping.g1Desc') },
    { title: t('shipping.g2Title'), desc: t('shipping.g2Desc') },
    { title: t('shipping.g3Title'), desc: t('shipping.g3Desc') },
    { title: t('shipping.g4Title'), desc: t('shipping.g4Desc') },
  ]

  return (
    <div className="bg-ivory">
      <div className="container-luxe py-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-light text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            {t('shipping.home')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <span className="text-ink">{t('shipping.title')}</span>
        </nav>

        <Reveal>
          <div className="mt-8 max-w-2xl">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('shipping.eyebrow')}
            </span>
            <h1 className="mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
              {t('shipping.title')}
            </h1>
            <p className="mt-4 text-base font-light leading-relaxed text-muted">
              {t('shipping.lead')}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-12 grid grid-cols-1 gap-6 rounded-[1.75rem] border border-ink/8 bg-white p-6 sm:grid-cols-3 sm:gap-4">
            {highlights.map(({ Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ivory-deep text-blush-dark">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">{title}</p>
                  <p className="mt-1 text-[0.8rem] font-light leading-relaxed text-muted">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <section className="mt-16">
          <Reveal>
            <div className="flex flex-col gap-3">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
                {t('shipping.optionsTitle')}
              </span>
              <h2 className="font-display text-3xl font-medium text-ink sm:text-4xl">
                {t('shipping.optionsTitle')}
              </h2>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {options.map(({ Icon, title, desc, price }, index) => (
              <Reveal key={title} delay={index * 0.08}>
                <div className="flex h-full flex-col justify-between gap-6 rounded-[1.75rem] border border-ink/8 bg-white p-7 sm:p-9">
                  <div className="flex items-start gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ivory-deep text-blush-dark">
                      <Icon size={22} />
                    </span>
                    <div>
                      <p className="font-display text-xl text-ink">{title}</p>
                      <p className="mt-1.5 text-sm font-light text-muted">
                        {desc}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-ink">{price}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <Reveal>
            <div className="rounded-[1.75rem] border border-ink/8 bg-ink p-8 text-ivory sm:p-10">
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ivory/10 text-blush">
                    <Banknote size={22} />
                  </span>
                  <div>
                    <p className="font-display text-xl">{t('shipping.codTitle')}</p>
                    <p className="mt-1.5 max-w-md text-sm font-light leading-relaxed text-ivory/70">
                      {t('shipping.codDesc')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <section className="mt-16">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 rounded-[1.75rem] border border-ink/8 bg-white p-8 sm:flex-row sm:items-center sm:p-10">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-blush-soft text-blush-dark">
                  <Package size={22} />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-ink sm:text-3xl">
                    {t('shipping.trackingTitle')}
                  </h2>
                  <p className="mt-1.5 max-w-md text-sm font-light leading-relaxed text-muted">
                    {t('shipping.trackingDesc')}
                  </p>
                </div>
              </div>
              <Link
                to="/track-order"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-7 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
              >
                {t('shipping.trackingCta')}
              </Link>
            </div>
          </Reveal>
        </section>

        <section className="mt-16 pb-8">
          <Reveal>
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('shipping.goodToKnowTitle')}
            </span>
            <h2 className="mt-2 font-display text-3xl font-medium text-ink sm:text-4xl">
              {t('shipping.goodToKnowTitle')}
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {goodToKnow.map(({ title, desc }, index) => (
              <Reveal key={title} delay={index * 0.06}>
                <div className="flex items-start gap-3.5 rounded-2xl border border-ink/8 bg-white p-6">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink">{title}</p>
                    <p className="mt-1 text-sm font-light leading-relaxed text-muted">
                      {desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default ShippingPage
