import { Banknote, Truck, RefreshCcw, Gem } from 'lucide-react'
import { BENEFITS } from '../../constants/navigation'
import { useTranslation } from '../../hooks/useTranslation'

const ICONS = {
  cash: Banknote,
  shipping: Truck,
  exchange: RefreshCcw,
  quality: Gem,
}

const KEY_MAP = {
  cash: 'benefits.cash',
  shipping: 'benefits.fast',
  exchange: 'benefits.exchange',
  quality: 'benefits.quality',
}

function BenefitsBar() {
  const { t } = useTranslation()

  return (
    <section className="border-b border-ink/5 bg-ivory">
      <div className="container-luxe grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4">
        {BENEFITS.map((benefit, index) => {
          const Icon = ICONS[benefit.icon]
          const key = KEY_MAP[benefit.icon]
          return (
            <div
              key={benefit.title}
              className="flex flex-col items-center gap-3 text-center lg:flex-row lg:gap-4 lg:text-left rtl:lg:text-right"
            >
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-blush-soft/60 text-blush-dark">
                <Icon size={22} strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-display text-lg leading-tight text-ink">
                  {t(key)}
                </p>
                <p className="mt-0.5 text-xs font-light text-muted">
                  {t(`${key}Desc`)}
                </p>
              </div>
              {index < BENEFITS.length - 1 && (
                <span className="hidden h-10 w-px bg-ink/10 lg:ms-auto lg:block" />
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default BenefitsBar
