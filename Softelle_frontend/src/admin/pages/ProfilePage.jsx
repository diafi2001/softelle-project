import { useState } from 'react'
import { KeyRound, ShieldCheck, UserRound } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import {
  useAdminAuthStore,
  selectCurrentAdmin,
} from '../stores/adminAuthStore'
import { useAdminToastStore } from '../stores/toastStore'
import { formatDate } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

function ProfilePage() {
  const { t, language } = useAdminTranslation()
  const admin = useAdminAuthStore(selectCurrentAdmin)
  const updateProfile = useAdminAuthStore((state) => state.updateProfile)
  const changePassword = useAdminAuthStore((state) => state.changePassword)
  const audit = useAdminAuthStore((state) => state.audit)
  const push = useAdminToastStore((state) => state.push)

  const [name, setName] = useState(admin?.name ?? '')
  const [phone, setPhone] = useState(admin?.phone ?? '')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)

  if (!admin) return null

  const roleTone = admin.role === 'super_admin' ? 'violet' : admin.role === 'manager' ? 'blue' : 'zinc'

  const handleSaveProfile = () => {
    updateProfile({ name: name.trim() || admin.name, phone })
    push(t('profile.saved'))
  }

  const handleChangePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    if (newPassword.length < 8) {
      setPasswordError(t('profile.passwordShort'))
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('profile.passwordMismatch'))
      return
    }
    setPasswordSaving(true)
    const result = await changePassword({ currentPassword, newPassword })
    setPasswordSaving(false)
    if (result?.error === 'invalidCurrent') {
      setPasswordError(t('profile.invalidCurrent'))
      return
    }
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    push(t('profile.passwordChanged'))
  }

  return (
    <div>
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="admin-card p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blush/20 text-blush-dark dark:text-blush">
                <UserRound size={18} />
              </span>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                {t('profile.profileInfo')}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.name')}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.email')}
                </label>
                <input type="email" value={admin.email} disabled className="admin-input opacity-60" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.phone')}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.role')}
                </label>
                <div className="pt-1.5">
                  <Badge tone={roleTone}>{t(`settings.${admin.role}`)}</Badge>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.memberSince')}
                </label>
                <p className="pt-1 text-sm text-zinc-700 dark:text-zinc-200">
                  {formatDate(admin.createdAt, { language })}
                </p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.lastLogin')}
                </label>
                <p className="pt-1 text-sm text-zinc-700 dark:text-zinc-200">
                  {admin.lastLogin ? formatDate(admin.lastLogin, { language }) : '—'}
                </p>
              </div>
            </div>
            <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <Button onClick={handleSaveProfile}>{t('profile.saveChanges')}</Button>
            </div>
          </div>

          <div className="admin-card p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blush/20 text-blush-dark dark:text-blush">
                <KeyRound size={18} />
              </span>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                {t('profile.changePassword')}
              </h3>
            </div>
            <form onSubmit={handleChangePassword} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.currentPassword')}
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.newPassword')}
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('profile.confirmPassword')}
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="admin-input"
                />
              </div>
              {passwordError && (
                <p className="sm:col-span-3 rounded-lg bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  {passwordError}
                </p>
              )}
              <div className="sm:col-span-3">
                <Button type="submit" disabled={passwordSaving}>
                  {t('profile.changePassword')}
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div>
          <div className="admin-card p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blush/20 text-blush-dark dark:text-blush">
                <ShieldCheck size={18} />
              </span>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                {t('profile.auditLog')}
              </h3>
            </div>
            {audit.length === 0 ? (
              <EmptyState title={t('profile.noActivity')} compact />
            ) : (
              <ul className="space-y-4">
                {audit.slice(0, 12).map((entry) => (
                  <li key={entry.id} className="relative flex gap-3">
                    <span
                      className={[
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        entry.action.includes('login')
                          ? 'bg-green-500'
                          : entry.action.includes('password')
                            ? 'bg-amber-500'
                            : 'bg-zinc-300 dark:bg-zinc-600',
                      ].join(' ')}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-100">
                        {entry.action}
                      </p>
                      <p className="truncate text-xs text-zinc-400">{entry.detail}</p>
                      <p className="text-[11px] text-zinc-400">
                        {formatDate(entry.timestamp, { language })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
