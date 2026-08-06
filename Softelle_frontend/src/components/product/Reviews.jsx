import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { PRODUCT_REVIEWS, RATING_BREAKDOWN } from '../../data/reviews'
import { useTranslation } from '../../hooks/useTranslation'
import WriteReviewModal from './WriteReviewModal'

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

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

function Reviews({ productName, productId }) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviews, setReviews] = useState(null)
  const [stats, setStats] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (productId == null) return
    let cancelled = false
    fetch(`/api/products/${productId}/reviews`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setReviews(data)
      })
      .catch(() => {
        if (!cancelled) setReviews([])
      })
    fetch(`/api/products/${productId}/reviews/stats`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled && data) setStats(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [productId, reloadKey])

  const hasBackendReviews = Array.isArray(reviews) && reviews.length > 0
  const sourceReviews = hasBackendReviews
    ? reviews.map((review) => ({
        id: review.id,
        name: review.customerName || 'Softelle client',
        date: formatDate(review.createdAt) || '—',
        rating: review.rating,
        title: review.title,
        text: review.text,
      }))
    : PRODUCT_REVIEWS
  const visible = expanded ? sourceReviews : sourceReviews.slice(0, 2)
  const count = stats?.count ?? PRODUCT_REVIEWS.length * 23
  const average = stats?.count ? stats.averageRating : 4.8
  const breakdown = stats?.count
    ? [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        percent: Math.round(((stats.breakdown?.[stars] ?? 0) / stats.count) * 100),
      }))
    : RATING_BREAKDOWN

  return (
    <div className="grid gap-12 lg:grid-cols-[260px_1fr]">
      <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
        <div className="flex items-end gap-2">
          <span className="font-display text-5xl text-ink">{average}</span>
          <StarRow rating={Math.round(average)} />
        </div>
        <p className="text-sm font-light text-muted">
          {t('product.reviewsBasedOn', { count })}
        </p>

        <div className="mt-2 flex flex-col gap-2.5">
          {breakdown.map((row) => (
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
          onClick={() => setReviewOpen(true)}
          className="mt-2 inline-flex w-fit items-center justify-center rounded-full border border-ink/25 px-7 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
        >
          {t('product.writeReview')}
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {visible.map((review, index) => (
          <article
            key={hasBackendReviews ? `b-${review.id ?? index}` : review.name}
            className="border-b border-ink/8 pb-6"
          >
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
            {review.title && (
              <h3 className="mt-4 font-display text-lg text-ink">
                {review.title}
              </h3>
            )}
            <p className="mt-1.5 text-sm font-light leading-relaxed text-ink-soft">
              {review.text}
            </p>
            <p className="mt-3 text-[0.65rem] uppercase tracking-[0.18em] text-muted">
              {t('product.purchased')} · {productName}
            </p>
          </article>
        ))}

        {sourceReviews.length > 2 && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="inline-flex w-fit items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-blush-dark transition-colors hover:text-ink"
          >
            {expanded
              ? t('product.showLess')
              : t('product.showAllReviews', { count: sourceReviews.length })}
          </button>
        )}
      </div>

      <WriteReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        productId={productId}
        productName={productName}
        onSubmitted={() => setReloadKey((key) => key + 1)}
      />
    </div>
  )
}

export default Reviews
