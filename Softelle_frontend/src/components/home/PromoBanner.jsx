import Reveal from '../ui/Reveal'
import Button from '../ui/Button'
import { PROMO_IMAGE } from '../../data/products'
import { useTranslation } from '../../hooks/useTranslation'

function PromoBanner() {
  const { t } = useTranslation()

  return (
    <section className="py-20 lg:py-28">
      <div className="container-luxe">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-blush">
            <div className="grid items-center lg:grid-cols-2">
              <div className="relative z-10 flex flex-col items-start gap-6 p-10 sm:p-14 lg:p-20">
                <span className="text-xs font-medium uppercase tracking-[0.3em] text-white/80">
                  {t('home.promoEyebrow')}
                </span>
                <h2 className="text-balance font-display text-4xl leading-tight font-medium text-white sm:text-5xl lg:text-6xl">
                  {t('home.promoTitle')}
                  <br />
                  {t('home.promoSub')}
                </h2>
                <p className="max-w-sm text-sm font-light leading-relaxed text-white/85">
                  {t('home.promoDesc')}
                </p>
                <Button to="/shop?filter=sale" variant="light" size="lg">
                  {t('home.shopTheSale')}
                </Button>
              </div>
              <div className="relative h-64 overflow-hidden lg:h-full lg:min-h-[30rem]">
                <img
                  src={PROMO_IMAGE}
                  alt={t('home.promoAlt')}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-blush via-transparent to-transparent rtl:bg-gradient-to-l" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default PromoBanner
