import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ChevronRight,
  User,
  UserPlus,
  Package,
  LogOut,
  Pencil,
  Sparkles,
} from 'lucide-react'
import Field from '../components/ui/Field'
import { useAuthStore, selectCurrentUser } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import { useTranslation } from '../hooks/useTranslation'
import { formatMoney } from '../utils/money'

function buildSchema(t, { confirm = false } = {}) {
  const base = z.object({
    firstName: z.string().min(1, t('auth.firstNameReq')),
    lastName: z.string().min(1, t('auth.lastNameReq')),
    email: z
      .string()
      .min(1, t('auth.emailReq'))
      .email(t('auth.emailInvalid')),
    password: z.string().min(6, t('auth.passwordShort')),
    confirmPassword: z.string().optional(),
  })
  return confirm
    ? base
        .superRefine((data, ctx) => {
          if (data.confirmPassword && data.confirmPassword !== data.password) {
            ctx.addIssue({
              code: 'custom',
              path: ['confirmPassword'],
              message: t('auth.confirmMismatch'),
            })
          }
        })
    : base
}

function buildLoginSchema(t) {
  return z.object({
    email: z
      .string()
      .min(1, t('auth.emailReq'))
      .email(t('auth.emailInvalid')),
    password: z.string().min(1, t('auth.passwordReq')),
  })
}

function AuthCard({ mode, setMode }) {
  const { t } = useTranslation()
  const register = useAuthStore((state) => state.register)
  const login = useAuthStore((state) => state.login)
  const showToast = useToastStore((state) => state.show)

  const loginForm = useForm({
    resolver: zodResolver(buildLoginSchema(t)),
  })
  const registerForm = useForm({
    resolver: zodResolver(buildSchema(t, { confirm: true })),
  })

  const onLogin = async (data) => {
    const { error } = await login(data)
    if (error) {
      loginForm.setError('email', {
        type: 'manual',
        message: t(`auth.${error}`),
      })
      return
    }
    showToast(t('auth.signedIn'))
  }

  const onRegister = async (data) => {
    const { error } = await register(data)
    if (error) {
      registerForm.setError('email', {
        type: 'manual',
        message: t(`auth.${error}`),
      })
      return
    }
    showToast(t('auth.accountCreated'))
  }

  const formStyles = 'flex flex-col gap-4'

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="grid grid-cols-2 gap-1 rounded-full bg-ivory-deep p-1">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-full text-xs font-medium uppercase tracking-[0.14em] transition-all duration-300 ${
            mode === 'login'
              ? 'bg-ink text-ivory'
              : 'text-ink-soft hover:text-ink'
          }`}
        >
          <User size={14} />
          {t('auth.signIn')}
        </button>
        <button
          type="button"
          onClick={() => setMode('register')}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-full text-xs font-medium uppercase tracking-[0.14em] transition-all duration-300 ${
            mode === 'register'
              ? 'bg-ink text-ivory'
              : 'text-ink-soft hover:text-ink'
          }`}
        >
          <UserPlus size={14} />
          {t('auth.createAccount')}
        </button>
      </div>

      {mode === 'login' ? (
        <form
          onSubmit={loginForm.handleSubmit(onLogin)}
          className={`mt-8 ${formStyles}`}
        >
          <Field
            label={t('auth.email')}
            type="email"
            placeholder="amelia@exemple.com"
            error={loginForm.formState.errors.email?.message}
            {...loginForm.register('email')}
          />
          <Field
            label={t('auth.password')}
            type="password"
            placeholder="••••••••"
            error={loginForm.formState.errors.password?.message}
            {...loginForm.register('password')}
          />
          <button
            type="submit"
            className="mt-2 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
          >
            {t('auth.signIn')}
          </button>
          <p className="text-center text-sm font-light text-muted">
            {t('auth.noAccount')}{' '}
            <button
              type="button"
              onClick={() => setMode('register')}
              className="font-medium text-blush-dark underline-offset-4 hover:underline"
            >
              {t('auth.createAccount')}
            </button>
          </p>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit(onRegister)}
          className={`mt-8 ${formStyles}`}
        >
          <div className="grid grid-cols-2 gap-4">
            <Field
              label={t('auth.firstName')}
              placeholder="Amelia"
              error={registerForm.formState.errors.firstName?.message}
              {...registerForm.register('firstName')}
            />
            <Field
              label={t('auth.lastName')}
              placeholder="Durand"
              error={registerForm.formState.errors.lastName?.message}
              {...registerForm.register('lastName')}
            />
          </div>
          <Field
            label={t('auth.email')}
            type="email"
            placeholder="amelia@exemple.com"
            error={registerForm.formState.errors.email?.message}
            {...registerForm.register('email')}
          />
          <Field
            label={t('auth.password')}
            type="password"
            placeholder="••••••••"
            error={registerForm.formState.errors.password?.message}
            {...registerForm.register('password')}
          />
          <Field
            label={t('auth.confirmPassword')}
            type="password"
            placeholder="••••••••"
            error={registerForm.formState.errors.confirmPassword?.message}
            {...registerForm.register('confirmPassword')}
          />
          <button
            type="submit"
            className="mt-2 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
          >
            {t('auth.createAccount')}
          </button>
          <p className="text-center text-sm font-light text-muted">
            {t('auth.haveAccount')}{' '}
            <button
              type="button"
              onClick={() => setMode('login')}
              className="font-medium text-blush-dark underline-offset-4 hover:underline"
            >
              {t('auth.signIn')}
            </button>
          </p>
        </form>
      )}
    </div>
  )
}

function ProfileView() {
  const { t, language } = useTranslation()
  const user = useAuthStore(selectCurrentUser)
  const updateProfile = useAuthStore((state) => state.updateProfile)
  const logout = useAuthStore((state) => state.logout)
  const showToast = useToastStore((state) => state.show)
  const [editing, setEditing] = useState(false)

  const profileForm = useForm({
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone ?? '',
    },
  })

  if (!user) return null

  const initial = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
  const memberDate = new Intl.DateTimeFormat(
    language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-GB',
    { year: 'numeric', month: 'long' },
  ).format(new Date(user.createdAt))

  const onSave = async (data) => {
    const { error } = await updateProfile(data)
    if (error) {
      showToast(t('auth.networkError'))
      return
    }
    setEditing(false)
    showToast(t('auth.saved'))
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex flex-col items-center gap-5 rounded-[1.75rem] border border-ink/8 bg-white p-8 text-center sm:flex-row sm:text-left">
        <div className="grid size-20 shrink-0 place-items-center rounded-full bg-ink font-display text-2xl text-ivory">
          {initial}
        </div>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-medium text-ink">
            {user.firstName} {user.lastName}
          </h1>
          <p className="mt-1 text-sm font-light text-muted">{user.email}</p>
          {user.phone && (
            <p className="text-sm font-light text-muted">{user.phone}</p>
          )}
          <p className="mt-2 text-xs font-light text-muted">
            {t('auth.memberSince', { date: memberDate })}
          </p>
        </div>
        <div className="flex flex-col gap-2.5 sm:items-end">
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink/20 px-5 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ink transition-colors duration-300 hover:border-ink"
          >
            <Pencil size={13} />
            {t('auth.editProfile')}
          </button>
          <button
            type="button"
            onClick={() => {
              logout()
              showToast(t('auth.signedOut'))
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-blush-dark/25 px-5 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-blush-dark transition-colors duration-300 hover:bg-blush-dark hover:text-white"
          >
            <LogOut size={13} />
            {t('auth.logOut')}
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={profileForm.handleSubmit(onSave)}
          className="mt-6 rounded-[1.75rem] border border-ink/8 bg-white p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t('auth.firstName')}
              error={profileForm.formState.errors.firstName?.message}
              {...profileForm.register('firstName', {
                required: t('auth.firstNameReq'),
              })}
            />
            <Field
              label={t('auth.lastName')}
              error={profileForm.formState.errors.lastName?.message}
              {...profileForm.register('lastName', {
                required: t('auth.lastNameReq'),
              })}
            />
            <div className="sm:col-span-2">
              <Field
                label={t('auth.phone')}
                type="tel"
                placeholder="0550 12 34 56"
                {...profileForm.register('phone')}
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
          >
            {t('auth.saveChanges')}
          </button>
        </form>
      )}

      <section className="mt-10">
        <div className="mb-5 flex items-center gap-3">
          <Package size={20} className="text-blush-dark" />
          <h2 className="font-display text-xl text-ink">{t('auth.orders')}</h2>
        </div>

        {user.orders.length === 0 ? (
          <div className="rounded-[1.75rem] border border-ink/8 bg-white p-8 text-center">
            <p className="font-display text-lg text-ink">{t('auth.noOrders')}</p>
            <p className="mt-1.5 text-sm font-light text-muted">
              {t('auth.noOrdersDesc')}
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
            >
              <Sparkles size={14} />
              {t('shop.discover')}
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {user.orders.map((order) => (
              <li
                key={order.orderNumber}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/8 bg-white p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="grid size-12 place-items-center rounded-full bg-ivory-deep text-blush-dark">
                    <Package size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {t('auth.orderNumber')} · {order.orderNumber}
                    </p>
                    <p className="text-xs font-light text-muted">
                      {t('auth.orderItems', { count: order.itemCount })} ·{' '}
                      {formatMoney(Number(order.total))}
                    </p>
                    <p className="text-xs font-light text-muted">
                      {t('auth.orderDate', {
                        date: new Intl.DateTimeFormat(
                          language === 'ar'
                            ? 'ar-DZ'
                            : language === 'fr'
                              ? 'fr-FR'
                              : 'en-GB',
                          { day: 'numeric', month: 'short', year: 'numeric' },
                        ).format(new Date(order.date)),
                      })}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-emerald-700">
                  {order.deliveryLabel}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function AccountPage() {
  const { t } = useTranslation()
  const user = useAuthStore(selectCurrentUser)
  const [mode, setMode] = useState('login')

  return (
    <div className="bg-ivory">
      <div className="container-luxe py-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-light text-muted"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            {t('shop.home')}
          </Link>
          <ChevronRight size={13} className="rtl:rotate-180" />
          <span className="text-ink">{t('auth.profileTitle')}</span>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-medium text-ink sm:text-5xl">
              {user ? t('auth.welcomeBack') : t('auth.profileTitle')}
            </h1>
            <p className="mt-2 text-sm font-light text-muted">
              {user ? t('auth.profileSub') : t('auth.accountBenefits')}
            </p>
          </div>
        </div>

        <div className="mt-10">
          {user ? <ProfileView /> : <AuthCard mode={mode} setMode={setMode} />}
        </div>
      </div>
    </div>
  )
}

export default AccountPage
