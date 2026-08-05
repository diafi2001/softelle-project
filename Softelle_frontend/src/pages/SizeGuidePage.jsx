import { Link } from 'react-router-dom'
import { ChevronRight, Ruler } from 'lucide-react'
import Reveal from '../components/ui/Reveal'
import { SIZE_GUIDE } from '../data/reviews'
import { useTranslation } from '../hooks/useTranslation'

function SizeGuidePage() {
  const { t } = useTranslation()

  const measures = [
    {
      title: t('sizeGuidePage.bustTitle'),
      step: t('sizeGuidePage.bustStep'),
      highlight: '31–40',
    },
    {
      title: t('sizeGuidePage.waistTitle'),
      step: t('sizeGuidePage.waistStep'),
      highlight: '24–33',
    },
    {
      title: t('sizeGuidePage.hipsTitle'),
      step: t('sizeGuidePage.hipsStep'),
      highlight: '34–43',
    },
  ]

  const tips = [
    t('sizeGuidePage.tip1'),
    t('sizeGuidePage.tip2'),
    t('sizeGuidePage.tip3'),
    t('sizeGuidePage.tip4'),
  ]

  return (
    <div className="bg-ivory">
      <div className="container-luxe py-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-light text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            {t('sizeGuidePage.home')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <span className="text-ink">{t('sizeGuidePage.title')}</span>
        </nav>

        <Reveal>
          <div className="mt-8 max-w-2xl">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('sizeGuidePage.eyebrow')}
            </span>
            <h1 className="mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
              {t('sizeGuidePage.title')}
            </h1>
            <p className="mt-4 text-base font-light leading-relaxed text-muted">
              {t('sizeGuidePage.lead')}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-12 overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white">
            <div className="flex items-center justify-between gap-4 border-b border-ink/8 px-7 py-5 sm:px-9">
              <h2 className="font-display text-xl text-ink sm:text-2xl">
                {t('sizeGuidePage.tableNote')}
              </h2>
              <span className="hidden items-center gap-2 text-xs font-light text-muted sm:flex">
                <Ruler size={15} />
                {t('sizeGuidePage.subtitle')}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-ink text-ivory">
                    <th className="px-7 py-3.5 text-start text-xs font-medium uppercase tracking-[0.16em]">
                      {t('product.sizeCol')}
                    </th>
                    <th className="px-7 py-3.5 text-start text-xs font-medium uppercase tracking-[0.16em]">
                      {t('product.bustCol')}
                    </th>
                    <th className="px-7 py-3.5 text-start text-xs font-medium uppercase tracking-[0.16em]">
                      {t('product.waistCol')}
                    </th>
                    <th className="px-7 py-3.5 text-start text-xs font-medium uppercase tracking-[0.16em]">
                      {t('product.hipsCol')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_GUIDE.map((row, index) => (
                    <tr
                      key={row.size}
                      className={
                        index % 2 ? 'bg-ivory-deep/50' : 'bg-white'
                      }
                    >
                      <td className="px-7 py-4 font-medium text-ink">
                        {row.size}
                      </td>
                      <td className="px-7 py-4 font-light text-ink-soft">
                        {row.bust}
                      </td>
                      <td className="px-7 py-4 font-light text-ink-soft">
                        {row.waist}
                      </td>
                      <td className="px-7 py-4 font-light text-ink-soft">
                        {row.hips}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        <section className="mt-16">
          <Reveal>
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('sizeGuidePage.howTitle')}
            </span>
            <h2 className="mt-2 font-display text-3xl font-medium text-ink sm:text-4xl">
              {t('sizeGuidePage.howTitle')}
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {measures.map(({ title, step, highlight }, index) => (
              <Reveal key={title} delay={index * 0.08}>
                <div className="flex h-full flex-col gap-5 rounded-[1.75rem] border border-ink/8 bg-white p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-full bg-ivory-deep font-display text-lg text-blush-dark">
                      {index + 1}
                    </span>
                    <span className="font-display text-2xl text-ink-soft/40">
                      {highlight}
                    </span>
                  </div>
                  <p className="font-display text-xl text-ink">{title}</p>
                  <p className="text-sm font-light leading-relaxed text-muted">
                    {step}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mt-16 pb-8">
          <Reveal>
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-blush-dark">
              {t('sizeGuidePage.tipsTitle')}
            </span>
            <h2 className="mt-2 font-display text-3xl font-medium text-ink sm:text-4xl">
              {t('sizeGuidePage.tipsTitle')}
            </h2>
          </Reveal>
          <ul className="mt-8 flex flex-col gap-3">
            {tips.map((tip, index) => (
              <Reveal key={tip} delay={index * 0.05}>
                <li className="flex items-start gap-3.5 rounded-2xl border border-ink/8 bg-white p-5">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-blush-dark" />
                  <p className="text-sm font-light leading-relaxed text-ink-soft">
                    {tip}
                  </p>
                </li>
              </Reveal>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

export default SizeGuidePage
