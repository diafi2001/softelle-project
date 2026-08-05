import { useState } from 'react'
import { Star } from 'lucide-react'
import { PRODUCT_REVIEWS, RATING_BREAKDOWN } from '../../data/reviews'
import { useTranslation } from '../../hooks/useTranslation'

function StarRow({ rating, size = 14 }) {
  const { t } = useTranslation()
  return (
    <div
      className="flex gap-0.5 text-gold"
      aria-label={t('product.ratingOutOf5', { rating })}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={size}
          className={index < rating ? 'fill-current' : 'text-ink/15'}
        />
      ))}
    </div>
  )
}

function Reviews({ productName }) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? PRODUCT_REVIEWS : PRODUCT_REVIEWS.slice(0, 2)
  const average = 4.8

  return (
    <div className="grid gap-12 lg:grid-cols-[260px_1fr]">
      <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
        <div className="flex items-end gap-2">
          <span className="font-display text-5xl text-ink">{average}</span>
          <StarRow rating={5} />
        </div>
        <p className="text-sm font-light text-muted">
          {t('product.reviewsBasedOn', { count: PRODUCT_REVIEWS.length * 23 })}
        </p>

        <div className="mt-2 flex flex-col gap-2.5">
          {RATING_BREAKDOWN.map((row) => (
            <div key={row.stars} className="flex items-center gap-3 text-xs">
              <span className="w-8 text-muted">
                {row.stars} {t('product.star')}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ivory-deep">
                <div
                  className="h-full rounded-full bg-gold"
                  style={{ width: `${row.percent}%` }}
                />
              </div>
              <span className="w-8 text-end text-muted">{row.percent}%</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="mt-2 inline-flex w-fit items-center justify-center rounded-full border border-ink/25 px-7 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
        >
          {t('product.writeReview')}
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {visible.map((review) => (
          <article key={review.name} className="border-b border-ink/8 pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-blush-soft font-display text-lg text-ink">
                  {review.name.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">{review.name}</p>
                  <p className="text-xs font-light text-muted">{review.date}</p>
                </div>
              </div>
              <StarRow rating={review.rating} />
            </div>
            <h3 className="mt-4 font-display text-lg text-ink">{review.title}</h3>
            <p className="mt-1.5 text-sm font-light leading-relaxed text-ink-soft">
              {review.text}
            </p>
            <p className="mt-3 text-[0.65rem] uppercase tracking-[0.18em] text-muted">
              {t('product.purchased')} · {productName}
            </p>
          </article>
        ))}

        {PRODUCT_REVIEWS.length > 2 && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="inline-flex w-fit items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-blush-dark transition-colors hover:text-ink"
          >
            {expanded
              ? t('product.showLess')
              : t('product.showAllReviews', { count: PRODUCT_REVIEWS.length })}
          </button>
        )}
      </div>
    </div>
  )
}

export default Reviews
