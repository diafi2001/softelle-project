import { useMemo, useState } from 'react'
import { BadgeCheck, Search, Star } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useReviewsStore } from '../stores/reviewsStore'
import { useProductsStore } from '../stores/productsStore'
import { useAdminToastStore } from '../stores/toastStore'
import { REVIEW_STATUSES } from '../constants/statuses'
import { formatDate, initials } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import Tabs from '../components/ui/Tabs'
import Button from '../components/ui/Button'
import StatusBadge from '../components/ui/StatusBadge'
import Badge from '../components/ui/Badge'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

function RatingStars({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={14}
          className={value <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-600'}
        />
      ))}
    </div>
  )
}

function ReviewsPage() {
  const { t, language } = useAdminTranslation()
  const reviews = useReviewsStore((state) => state.reviews)
  const setStatus = useReviewsStore((state) => state.setStatus)
  const removeReview = useReviewsStore((state) => state.removeReview)
  const products = useProductsStore((state) => state.products)
  const push = useAdminToastStore((state) => state.push)

  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)

  const productById = useMemo(() => {
    const map = {}
    for (const product of products) map[product.id] = product
    return map
  }, [products])

  const counts = useMemo(
    () => ({
      all: reviews.length,
      pending: reviews.filter((review) => review.status === 'pending').length,
      approved: reviews.filter((review) => review.status === 'approved').length,
      rejected: reviews.filter((review) => review.status === 'rejected').length,
    }),
    [reviews],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return reviews.filter((review) => {
      if (tab !== 'all' && review.status !== tab) return false
      if (query) {
        const haystack = `${review.productName} ${review.customerName} ${review.title} ${review.text}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [reviews, tab, search])

  const handleAction = (review, status) => {
    setStatus(review.id, status)
    push(t('reviews.statusUpdated', { status: t(`statuses.${status}`) }))
  }

  const handleDelete = () => {
    if (!deleting) return
    removeReview(deleting.id)
    push(t('reviews.deleted'))
    setDeleting(null)
  }

  return (
    <div>
      <PageHeader title={t('reviews.title')} subtitle={t('reviews.subtitle')} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { key: 'all', label: t('common.all'), count: counts.all },
            { key: 'pending', label: t('reviews.pending'), count: counts.pending },
            { key: 'approved', label: t('reviews.approved'), count: counts.approved },
            { key: 'rejected', label: t('reviews.rejected'), count: counts.rejected },
          ]}
          active={tab}
          onChange={setTab}
        />
        <div className="relative w-full lg:w-72">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('reviews.search')}
            className="admin-input pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card">
          <EmptyState title={t('reviews.noReviews')} description={t('reviews.noReviewsDesc')} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((review) => {
            const product = productById[review.productId]
            return (
              <div key={review.id} className="admin-card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/20 text-xs font-semibold text-blush-dark dark:text-blush">
                      {initials(review.customerName)}
                    </span>
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-white">
                        {review.customerName}
                        {review.verified && (
                          <BadgeCheck size={14} className="text-sky-500" />
                        )}
                      </p>
                      <p className="text-xs text-zinc-400">{formatDate(review.date, { language })}</p>
                    </div>
                  </div>
                  <StatusBadge status={review.status} map={REVIEW_STATUSES} size="sm" />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={product?.image ?? ''}
                      alt={review.productName}
                      className="h-9 w-9 rounded-lg object-cover"
                    />
                    <span className="truncate text-sm text-zinc-600 dark:text-zinc-300">
                      {review.productName}
                    </span>
                  </div>
                  <RatingStars rating={review.rating} />
                </div>

                <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-100">
                  {review.title}
                </p>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {review.text}
                </p>

                <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  {review.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => handleAction(review, 'approved')}>
                        {t('reviews.approve')}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleAction(review, 'rejected')}>
                        {t('reviews.reject')}
                      </Button>
                    </>
                  )}
                  {review.status === 'rejected' && (
                    <Button size="sm" variant="outline" onClick={() => handleAction(review, 'pending')}>
                      {t('reviews.pending')}
                    </Button>
                  )}
                  {review.status === 'approved' && (
                    <Badge tone="green">{t('reviews.verified')}</Badge>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleting(review)}
                    className="ml-auto text-xs font-medium text-zinc-400 transition-colors hover:text-red-600"
                  >
                    {t('common.delete')}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={t('reviews.deleted')}
      />
    </div>
  )
}

export default ReviewsPage
