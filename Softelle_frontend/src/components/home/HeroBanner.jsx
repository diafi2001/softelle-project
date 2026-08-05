import { motion } from 'framer-motion'
import Button from '../ui/Button'
import { HERO_IMAGE } from '../../data/products'
import { useTranslation } from '../../hooks/useTranslation'

const EASE = [0.22, 1, 0.36, 1]

const fadeUp = {
  hidden: { opacity: 0, y: 34 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease: EASE },
  }),
}

function HeroBanner() {
  const { t } = useTranslation()

  return (
    <section className="relative overflow-hidden bg-ivory-deep">
      <div className="container-luxe grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-0">
        <motion.div
          className="flex flex-col items-start gap-7 py-6 lg:py-28"
          initial="hidden"
          animate="visible"
        >
          <motion.span
            variants={fadeUp}
            custom={0}
            className="text-xs font-medium uppercase tracking-[0.32em] text-blush-dark"
          >
            {t('home.heroEyebrow')}
          </motion.span>

          <motion.h1
            variants={fadeUp}
            custom={1}
            className="text-balance font-display text-5xl leading-[1.05] font-medium text-ink sm:text-6xl lg:text-7xl"
          >
            {t('home.heroTitleA')}
            <br />
            <em className="text-blush-dark">{t('home.heroTitleEm')}</em>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            className="max-w-md text-base font-light leading-relaxed text-ink-soft"
          >
            {t('home.heroSub')}
          </motion.p>

          <motion.div
            variants={fadeUp}
            custom={3}
            className="mt-2 flex flex-wrap items-center gap-4"
          >
            <Button to="/shop?filter=new" size="lg">
              {t('home.shopNewArrivals')}
            </Button>
            <Button to="/shop" variant="outline" size="lg">
              {t('home.exploreCollections')}
            </Button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            custom={4}
            className="mt-6 flex items-center gap-8 text-sm text-ink-soft"
          >
            {[
              ['4.9', t('home.statRating')],
              ['12k+', t('home.statClients')],
              ['30', t('home.statReturns')],
            ].map(([value, label]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="font-display text-2xl text-ink">{value}</span>
                <span className="text-xs tracking-wide text-muted">{label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          className="relative hidden lg:block"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <div className="relative overflow-hidden rounded-[3rem]">
            <img
              src={HERO_IMAGE}
              alt={t('home.heroAlt')}
              className="aspect-[4/5] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
          </div>

          <motion.div
            className="absolute -left-10 top-16 rounded-3xl bg-white/90 p-5 shadow-lift backdrop-blur rtl:-right-10 rtl:left-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8, ease: EASE }}
          >
            <p className="text-[0.65rem] uppercase tracking-[0.22em] text-muted">
              {t('home.newDrop')}
            </p>
            <p className="font-display text-xl text-ink">{t('home.silkCollection')}</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default HeroBanner
