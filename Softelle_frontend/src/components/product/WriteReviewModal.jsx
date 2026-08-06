import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, Star, X } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'
import { useToastStore } from '../../store/toastStore'
import { useAuthStore, selectCurrentUser } from '../../store/authStore'

function WriteReviewModal({ open, onClose, onSubmitted, productId, productName }) {
  const { t } = useTranslation()
  const showToast = useToastStore((state) => state.show)
  const currentUser = useAuthStore(selectCurrentUser)

  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setRating(0)
      setHoverRating(0)
      setTitle('')
      setMessage('')
      setError('')
      if (currentUser) {
        setFirstName(currentUser.firstName ?? '')
        setLastName(currentUser.lastName ?? '')
        setPhone(currentUser.phone ?? '')
        setEmail(currentUser.email ?? '')
      }
    }
  }, [open, currentUser])

  const submit = async () => {
    if (rating < 1) {
      setError(t('product.reviewRatingRequired'))
      return
    }
    if (!message.trim()) {
      setError(t('product.reviewMessageRequired'))
      return
    }
    if (!firstName.trim() || !phone.trim()) {
      setError(t('product.reviewIdentityHint'))
      return
    }
    setSubmitting(true)
    setError('')
    try {
      let clientId
      let authorization

      if (currentUser) {
        clientId = currentUser.id
        authorization = `Bearer ${useAuthStore.getState().token}`
      } else {
        const guestResponse = await fetch('/api/clients/guest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName: firstName.trim(),
            lastName: lastName.trim() || undefined,
            email: email.trim() || undefined,
            phone: phone.trim(),
          }),
        })
        if (!guestResponse.ok) throw new Error('guest')
        const guest = await guestResponse.json()
        clientId = guest.id
      }

      const reviewResponse = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authorization ? { Authorization: authorization } : {}),
        },
        body: JSON.stringify({
          productId,
          clientId,
          rating,
          title: title.trim() || null,
          message: message.trim(),
        }),
      })
      if (reviewResponse.status === 409) {
        setError(t('product.reviewDuplicate'))
        return
      }
      if (!reviewResponse.ok) throw new Error('review')

      showToast(t('product.reviewSuccess'))
      onSubmitted?.()
      onClose()
    } catch {
      setError(t('product.reviewFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <div
            className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t('product.reviewModalTitle')}
          >
            <motion.div
              className="my-8 w-full max-w-lg rounded-[2rem] bg-ivory p-7 shadow-lift sm:p-9"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-2xl text-ink">
                    {t('product.reviewModalTitle')}
                  </h2>
                  <p className="mt-1 text-sm font-light text-muted">
                    {t('product.reviewModalSubtitle', { name: productName })}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={t('product.reviewClose')}
                  onClick={onClose}
                  className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory-deep"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-5">
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-muted">
                    {t('product.reviewRatingLabel')}
                  </p>
                  <div
                    className="flex gap-1.5"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active = (hoverRating || rating) >= value
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-label={`${value}`}
                          onMouseEnter={() => setHoverRating(value)}
                          onClick={() => setRating(value)}
                          className="transition-transform duration-150 hover:scale-110"
                        >
                          <Star
                            size={26}
                            className={
                              active
                                ? 'fill-current text-gold'
                                : 'text-ink/15'
                            }
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t('product.reviewTitlePlaceholder')}
                    className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm font-light text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
                  />
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t('product.reviewMessagePlaceholder')}
                    rows={4}
                    className="w-full resize-none rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm font-light text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
                  />
                </div>

                <div className="rounded-2xl border border-ink/10 bg-white/60 p-4">
                  <p className="mb-3 text-xs font-light text-muted">
                    {t('product.reviewIdentityHint')}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder={t('product.reviewNamePlaceholder')}
                      className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm font-light text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
                    />
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder={t('product.reviewLastNamePlaceholder')}
                      className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm font-light text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t('product.reviewPhonePlaceholder')}
                      className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm font-light text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('product.reviewEmailPlaceholder')}
                      className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm font-light text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
                    />
                  </div>
                </div>

                {error && (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-light text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  onClick={submit}
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-8 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark disabled:opacity-60"
                >
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  {submitting
                    ? t('product.reviewSubmitting')
                    : t('product.reviewSubmit')}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

export default WriteReviewModal
