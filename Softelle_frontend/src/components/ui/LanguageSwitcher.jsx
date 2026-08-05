import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Languages } from 'lucide-react'
import { useLanguageStore, LANGUAGES } from '../../store/languageStore'
import { useTranslation } from '../../hooks/useTranslation'

function LanguageSwitcher({ align = 'right' }) {
  const { t } = useTranslation()
  const language = useLanguageStore((state) => state.language)
  const setLanguage = useLanguageStore((state) => state.setLanguage)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const current = LANGUAGES.find((lang) => lang.code === language) ?? LANGUAGES[0]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={t('common.language')}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 items-center gap-1 rounded-full px-2.5 text-[0.7rem] font-medium tracking-[0.15em] text-ink transition-colors hover:bg-ivory-deep"
      >
        <Languages size={15} className="text-muted" />
        <span className="uppercase">{current.short}</span>
        <ChevronDown
          size={12}
          className={`text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          className={`absolute top-full z-50 mt-2 w-40 overflow-hidden rounded-2xl border border-ink/5 bg-ivory shadow-lift ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {LANGUAGES.map((lang) => (
            <li key={lang.code}>
              <button
                type="button"
                onClick={() => {
                  setLanguage(lang.code)
                  setOpen(false)
                }}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors hover:bg-ivory-deep ${
                  lang.code === language ? 'font-medium text-blush-dark' : 'text-ink'
                }`}
              >
                <span>{lang.label}</span>
                {lang.code === language && <Check size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default LanguageSwitcher
