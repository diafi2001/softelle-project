import { useEffect, useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useAdminAuthStore } from '../stores/adminAuthStore'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useLanguageStore, LANGUAGES } from '../../store/languageStore'
import Button from '../components/ui/Button'

function LanguageSelect() {
  const language = useLanguageStore((state) => state.language)
  const setLanguage = useLanguageStore((state) => state.setLanguage)

  return (
    <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <Languages size={14} className="ml-2 text-zinc-400" />
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          type="button"
          onClick={() => setLanguage(lang.code)}
          className={[
            'rounded-lg px-2.5 py-1.5 text-xs font-medium uppercase transition-colors',
            lang.code === language
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
          ].join(' ')}
        >
          {lang.short}
        </button>
      ))}
    </div>
  )
}

function AdminLoginPage() {
  const { t } = useAdminTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  const login = useAdminAuthStore((state) => state.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [remainingMs, setRemainingMs] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const from = location.state?.from ?? '/admin'

  useEffect(() => {
    if (!remainingMs) return undefined
    const id = window.setInterval(() => {
      setRemainingMs((value) => Math.max(0, value - 1000))
    }, 1000)
    return () => window.clearInterval(id)
  }, [remainingMs])

  const validate = () => {
    const errors = {}
    if (!email.trim()) errors.email = t('login.invalidEmail')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = t('login.invalidEmail')
    }
    if (!password) errors.password = t('login.passwordRequired')
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    const result = await login({ email, password })
    setSubmitting(false)
    if (result.error === 'locked') {
      setRemainingMs(result.remainingMs)
      return
    }
    if (result.error) {
      setError(t('login.invalid'))
      return
    }
    navigate(from, { replace: true })
  }

  const fillDemo = () => {
    setEmail('admin@softelle.com')
    setPassword('Admin@1234')
    setFieldErrors({})
    setError(null)
  }

  const lockedMinutes = Math.ceil(remainingMs / 60000)

  return (
    <div className="relative flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-blush/10 to-transparent" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
        >
          <ArrowLeft size={16} />
          {t('login.backToStore')}
        </Link>
        <LanguageSelect />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <div className="admin-card p-8">
            <div className="mb-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-lg dark:bg-white dark:text-zinc-900">
                <ShieldCheck size={26} />
              </span>
              <h1 className="mt-5 text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                {t('login.adminBrand')}
              </h1>
              <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                {t('login.subtitle')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('login.email')}
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="admin-input pl-10"
                    placeholder="admin@softelle.com"
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('login.password')}
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="admin-input pl-10 pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? t('login.password') : t('login.password')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  {error}
                </p>
              )}

              {remainingMs > 0 && (
                <p className="rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                  {t('login.locked', { minutes: lockedMinutes })}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    {t('login.signingIn')}
                  </span>
                ) : (
                  t('login.signIn')
                )}
              </Button>
            </form>

            <button
              type="button"
              onClick={fillDemo}
              className="mt-5 flex w-full items-center gap-2.5 rounded-xl border border-dashed border-zinc-300 px-4 py-3 text-left transition-colors hover:border-blush-dark hover:bg-blush/5 dark:border-zinc-700 dark:hover:border-blush dark:hover:bg-blush/10"
            >
              <KeyRound size={16} className="shrink-0 text-blush-dark dark:text-blush" />
              <span className="min-w-0">
                <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-200">
                  {t('login.defaultCredentials')}
                </span>
                <span className="block truncate text-xs text-zinc-400 dark:text-zinc-500">
                  admin@softelle.com / Admin@1234
                </span>
              </span>
            </button>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-800/50">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-blush-dark dark:text-blush" />
              <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {t('login.secureNote')}
              </p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}

export default AdminLoginPage
