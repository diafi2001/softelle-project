import { useRef, useState } from 'react'
import { useTranslation } from '../../hooks/useTranslation'

function ImageGallery({ images, name }) {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const mainRef = useRef(null)

  const handleMove = (event) => {
    if (!zoomed || !mainRef.current) return
    const rect = mainRef.current.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setOrigin(`${x}% ${y}%`)
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[76px_1fr] lg:grid-cols-[80px_1fr]">
      <div className="no-scrollbar order-2 flex gap-3 sm:order-1 sm:flex-col">
        {images.map((src, index) => (
          <button
            key={src}
            type="button"
            aria-label={t('product.viewImage', {
              index: index + 1,
              length: images.length,
            })}
            onClick={() => setActive(index)}
            className={`shrink-0 overflow-hidden rounded-2xl transition-all duration-300 ${
              index === active
                ? 'ring-2 ring-blush-dark ring-offset-2 ring-offset-ivory'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            <img
              src={src}
              alt=""
              loading="lazy"
              className="aspect-[4/5] w-16 object-cover lg:w-20"
            />
          </button>
        ))}
      </div>

      <div
        ref={mainRef}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMove}
        className="relative order-1 cursor-zoom-in overflow-hidden rounded-[2rem] bg-ivory-deep sm:order-2"
      >
        <img
          src={images[active]}
          alt={name}
          className="aspect-[4/5] w-full object-cover transition-transform duration-300 ease-luxe"
          style={{ transformOrigin: origin, transform: zoomed ? 'scale(1.7)' : 'scale(1)' }}
        />
        {zoomed && (
          <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/80 px-3 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink backdrop-blur rtl:right-auto rtl:left-4">
            {t('product.zoom')}
          </span>
        )}
      </div>
    </div>
  )
}

export default ImageGallery
