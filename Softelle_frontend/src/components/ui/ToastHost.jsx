import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useToastStore } from '../../store/toastStore'

function ToastHost() {
  const message = useToastStore((state) => state.message)

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          className="pointer-events-none fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 lg:bottom-10"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-sm font-light text-ivory shadow-lift">
            <Sparkles size={15} className="text-gold" />
            {message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ToastHost
