import { useEffect, useState } from 'react'
import { Star, Quote } from 'lucide-react'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import { REVIEWS } from '../../data/products'
import { useTranslation } from '../../hooks/useTranslation'

function ReviewsSection() {
  const { t } = useTranslation()
  const [items, setItems] = useState(REVIEWS)

  useEffect(() => {
    let cancelled = false
    fetch('/api/reviews/featured')
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (cancelled || !Array.isArray(data) || data.length === 0) return
        setItems(
          data.map((review) => ({
            name: review.customerName || 'Softelle client',
            location: review.location || '',
            rating: review.rating,
            text: review.text,
            product: review.productName,
          })),
        )
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="bg-ivory-deep/60 py-20 lg:py-28">
      <div className="container-luxe">
        <SectionHeading
          eyebrow={t('home.reviewsEyebrow')}
          title={t('home.reviewsTitle')}
          description={t('home.reviewsDesc')}
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.slice(0, 3).map((review, index) => (
            <Reveal key={review.name} delay={index * 0.12}>
              <figure className="flex h-full flex-col gap-5 rounded-[2rem] bg-white p-8 shadow-card">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-gold">
                    {Array.from({ length: review.rating }).map((_, star) => (
                      <Star key={star} size={15} className="fill-current" />
                    ))}
                  </div>
                  <Quote size={26} className="text-blush-soft" />
                </div>
                <blockquote className="flex-1 text-sm font-light leading-relaxed text-ink-soft">
                  “{review.text}”
                </blockquote>
                <figcaption>
                  <p className="font-display text-lg text-ink">{review.name}</p>
                  <p className="text-xs font-light text-muted">
                    {review.location ? `${review.location} · ` : ''}
                    {review.product}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ReviewsSection
