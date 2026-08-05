import { useState, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

function SelectMenu({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onClick = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [])

  const active = options.find((option) => option.value === value)

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="inline-flex h-11 items-center gap-2.5 rounded-full border border-ink/15 bg-white px-5 text-sm text-ink transition-colors duration-300 hover:border-ink/35"
      >
        {label && (
          <span className="text-xs uppercase tracking-[0.16em] text-muted">
            {label}:
          </span>
        )}
        <span className="font-medium">{active?.label}</span>
        <ChevronDown
          size={15}
          className={`text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            className="absolute right-0 z-30 mt-2 w-56 origin-top-right overflow-hidden rounded-2xl bg-white p-2 shadow-lift"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {options.map((option) => (
              <li key={option.value} role="option" aria-selected={option.value === value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className={`w-full rounded-xl px-4 py-2.5 text-left text-sm transition-colors duration-200 ${
                    option.value === value
                      ? 'bg-ivory-deep font-medium text-ink'
                      : 'text-ink-soft hover:bg-ivory-deep/60'
                  }`}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SelectMenu
