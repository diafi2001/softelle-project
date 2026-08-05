import { useMemo, useState } from 'react'
import {
  Building2,
  CreditCard,
  Mail,
  MessageSquareText,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  Truck,
} from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useSettingsStore } from '../stores/settingsStore'
import {
  useAdminAuthStore,
  selectCurrentAdmin,
  hasPermission,
} from '../stores/adminAuthStore'
import { useAdminToastStore } from '../stores/toastStore'
import { formatDate } from '../utils/format'
import { dzdSymbol } from '../../utils/money'
import PageHeader from '../components/ui/PageHeader'
import Tabs from '../components/ui/Tabs'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { ROLES } from '../stores/adminAuthStore'

const SETTINGS_TABS = [
  { key: 'store', icon: Building2 },
  { key: 'shipping', icon: Truck },
  { key: 'payments', icon: CreditCard },
  { key: 'taxes', icon: Receipt },
  { key: 'templates', icon: MessageSquareText },
  { key: 'notifications', icon: Mail },
  { key: 'admins', icon: ShieldCheck },
]

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2.5">
      <span className="text-sm text-zinc-700 dark:text-zinc-200">{label}</span>
      <span className="relative inline-flex items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          className={[
            'h-6 w-11 rounded-full transition-colors',
            checked
              ? 'bg-blush-dark dark:bg-blush'
              : 'bg-zinc-300 dark:bg-zinc-700',
          ].join(' ')}
        />
        <span
          className={[
            'absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-5' : '',
          ].join(' ')}
        />
      </span>
    </label>
  )
}

function AddAdminModal({ open, onClose, onAdd }) {
  const { t } = useAdminTranslation()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'manager' })
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const result = await onAdd(form)
    if (result?.error === 'exists') {
      setError(t('settings.exists'))
      return
    }
    onClose()
    setForm({ name: '', email: '', phone: '', password: '', role: 'manager' })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('settings.addAdmin')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="admin-form">
            {t('common.create')}
          </Button>
        </>
      }
    >
      <form id="admin-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </p>
        )}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('settings.name')} *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('settings.email')} *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            className="admin-input"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('settings.phone')}
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('settings.role')}
            </label>
            <select
              value={form.role}
              onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
              className="admin-input"
            >
              {Object.keys(ROLES).map((key) => (
                <option key={key} value={key}>
                  {t(`settings.${key}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('settings.password')} *
          </label>
          <input
            type="text"
            required
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            className="admin-input"
          />
        </div>
      </form>
    </Modal>
  )
}

function SettingsPage() {
  const { t, language } = useAdminTranslation()
  const settings = useSettingsStore((state) => state.settings)
  const updateStore = useSettingsStore((state) => state.updateStore)
  const updateShipping = useSettingsStore((state) => state.updateShipping)
  const updateWilaya = useSettingsStore((state) => state.updateWilaya)
  const updatePayments = useSettingsStore((state) => state.updatePayments)
  const updateTaxes = useSettingsStore((state) => state.updateTaxes)
  const updateNotifications = useSettingsStore((state) => state.updateNotifications)
  const updateEmailTemplates = useSettingsStore((state) => state.updateEmailTemplates)
  const updateSmsTemplates = useSettingsStore((state) => state.updateSmsTemplates)

  const admin = useAdminAuthStore(selectCurrentAdmin)
  const admins = useAdminAuthStore((state) => state.admins)
  const addAdmin = useAdminAuthStore((state) => state.addAdmin)
  const removeAdmin = useAdminAuthStore((state) => state.removeAdmin)

  const push = useAdminToastStore((state) => state.push)
  const [tab, setTab] = useState('store')
  const [addOpen, setAddOpen] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [wilayaSearch, setWilayaSearch] = useState('')

  const canManageAdmins = hasPermission(admin, 'accounts')
  const visibleTabs = SETTINGS_TABS.filter(
    (item) => item.key !== 'admins' || canManageAdmins,
  )

  const wilayas = settings.shipping.wilayas ?? []
  const filteredWilayas = wilayaSearch.trim()
    ? wilayas.filter((item) => item.name.toLowerCase().includes(wilayaSearch.trim().toLowerCase()))
    : wilayas

  const emailKeys = useMemo(() => Object.keys(settings.emailTemplates), [settings.emailTemplates])
  const smsKeys = useMemo(() => Object.keys(settings.smsTemplates), [settings.smsTemplates])

  const notify = (messageKey) => push(t(`settings.${messageKey}`))

  const handleRemoveAdmin = () => {
    if (!removing) return
    const result = removeAdmin(removing.id)
    if (result?.error === 'selfRemove') {
      push(t('settings.selfRemove'))
    } else {
      push(t('settings.adminRemoved'))
    }
    setRemoving(null)
  }

  const canRemove = (id) => id !== admin?.id

  return (
    <div>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <Tabs
        items={visibleTabs.map((item) => ({
          key: item.key,
          label: t(`settings.${item.key}`),
          icon: item.icon,
        }))}
        active={tab}
        onChange={setTab}
        className="mb-6"
      />

      {tab === 'store' && (
        <div className="admin-card max-w-3xl p-6">
          <h3 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-white">
            {t('settings.storeInfo')}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t('settings.storeName')}
              </label>
              <input
                type="text"
                defaultValue={settings.store.name}
                onChange={(event) => updateStore({ name: event.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t('settings.currency')}
              </label>
              <select
                value={settings.store.currency}
                onChange={(event) => updateStore({ currency: event.target.value })}
                className="admin-input"
              >
                <option value="USD">USD — $</option>
                <option value="DZD">DZD — {dzdSymbol(language)}</option>
                <option value="EUR">EUR — €</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t('settings.tagline')}
              </label>
              <input
                type="text"
                defaultValue={settings.store.tagline}
                onChange={(event) => updateStore({ tagline: event.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t('settings.supportEmail')}
              </label>
              <input
                type="email"
                defaultValue={settings.store.email}
                onChange={(event) => updateStore({ email: event.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t('settings.supportPhone')}
              </label>
              <input
                type="text"
                defaultValue={settings.store.phone}
                onChange={(event) => updateStore({ phone: event.target.value })}
                className="admin-input"
              />
            </div>
          </div>
          <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <Button onClick={() => notify('saved')}>{t('common.save')}</Button>
          </div>
        </div>
      )}

      {tab === 'shipping' && (
        <div className="max-w-4xl space-y-4">
          <div className="admin-card p-6">
            <h3 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-white">
              {t('settings.shippingSettings')}
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('settings.freeThreshold')}
                </label>
                <input
                  type="number"
                  min="0"
                  defaultValue={settings.shipping.freeThreshold}
                  onChange={(event) => updateShipping({ freeThreshold: Number(event.target.value) || 0 })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('settings.dispatchHours')}
                </label>
                <input
                  type="number"
                  min="0"
                  defaultValue={settings.shipping.dispatchHours}
                  onChange={(event) => updateShipping({ dispatchHours: Number(event.target.value) || 0 })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('settings.homeDays')}
                </label>
                <input
                  type="text"
                  defaultValue={settings.shipping.homeDays}
                  onChange={(event) => updateShipping({ homeDays: event.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  {t('settings.communeDays')}
                </label>
                <input
                  type="text"
                  defaultValue={settings.shipping.communeDays}
                  onChange={(event) => updateShipping({ communeDays: event.target.value })}
                  className="admin-input"
                />
              </div>
            </div>
            <Toggle
              checked={settings.shipping.nationalCoverage}
              onChange={(value) => updateShipping({ nationalCoverage: value })}
              label={t('settings.nationalCoverage')}
            />
            <div className="mt-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <Button onClick={() => notify('saved')}>{t('common.save')}</Button>
            </div>
          </div>

          <div className="admin-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {t('settings.wilayas')}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {t('settings.activeWilayasCount', {
                    count: wilayas.filter((item) => item.homeEnabled || item.communeEnabled).length,
                    total: wilayas.length,
                  })}
                </p>
              </div>
              <input
                type="search"
                value={wilayaSearch}
                onChange={(event) => setWilayaSearch(event.target.value)}
                placeholder={t('settings.searchWilaya')}
                className="admin-input h-9 w-56"
              />
            </div>
            <div className="max-h-[28rem] divide-y divide-zinc-100 overflow-y-auto rounded-xl border border-zinc-100 dark:divide-zinc-800 dark:border-zinc-800">
              {filteredWilayas.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-zinc-400">{t('settings.noWilayas')}</p>
              )}
              {filteredWilayas.map((wilaya) => (
                <div key={wilaya.code} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                  <span className="w-44 shrink-0 text-sm font-medium text-zinc-800 dark:text-zinc-100">
                    {wilaya.code} — {wilaya.name}
                  </span>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                    <input
                      type="checkbox"
                      checked={wilaya.homeEnabled}
                      onChange={(event) => updateWilaya(wilaya.code, { homeEnabled: event.target.checked })}
                      className="h-4 w-4 accent-blush-dark"
                    />
                    {t('settings.homeAvailable')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    disabled={!wilaya.homeEnabled}
                    value={wilaya.homeFee}
                    onChange={(event) => updateWilaya(wilaya.code, { homeFee: Number(event.target.value) || 0 })}
                    className="admin-input h-9 w-24 disabled:opacity-50"
                    aria-label={t('settings.homeFee')}
                  />
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                    <input
                      type="checkbox"
                      checked={wilaya.communeEnabled}
                      onChange={(event) => updateWilaya(wilaya.code, { communeEnabled: event.target.checked })}
                      className="h-4 w-4 accent-blush-dark"
                    />
                    {t('settings.communeAvailable')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    disabled={!wilaya.communeEnabled}
                    value={wilaya.communeFee}
                    onChange={(event) => updateWilaya(wilaya.code, { communeFee: Number(event.target.value) || 0 })}
                    className="admin-input h-9 w-24 disabled:opacity-50"
                    aria-label={t('settings.communeFee')}
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <Button onClick={() => notify('saved')}>{t('common.save')}</Button>
            </div>
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="admin-card max-w-3xl p-6">
          <h3 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-white">
            {t('settings.paymentsSettings')}
          </h3>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            <Toggle
              checked={settings.payments.cod.enabled}
              onChange={(value) => updatePayments({ cod: { ...settings.payments.cod, enabled: value } })}
              label={t('settings.cod')}
            />
            <Toggle
              checked={settings.payments.card.enabled}
              onChange={(value) => updatePayments({ card: { ...settings.payments.card, enabled: value } })}
              label={t('settings.card')}
            />
          </div>
          <div className="mt-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <Button onClick={() => notify('saved')}>{t('common.save')}</Button>
          </div>
        </div>
      )}

      {tab === 'taxes' && (
        <div className="admin-card max-w-3xl p-6">
          <h3 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-white">
            {t('settings.taxesSettings')}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t('settings.taxRate')}
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                disabled={!settings.taxes.enabled}
                defaultValue={settings.taxes.rate * 100}
                onChange={(event) => updateTaxes({ rate: Number(event.target.value) / 100 || 0 })}
                className="admin-input disabled:opacity-50"
              />
            </div>
          </div>
          <Toggle
            checked={settings.taxes.enabled}
            onChange={(value) => updateTaxes({ enabled: value })}
            label={t('settings.taxEnabled')}
          />
          <Toggle
            checked={settings.taxes.includedInPrice}
            onChange={(value) => updateTaxes({ includedInPrice: value })}
            label={t('settings.taxIncluded')}
          />
          <div className="mt-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <Button onClick={() => notify('saved')}>{t('common.save')}</Button>
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="max-w-3xl space-y-4">
          <div className="admin-card p-6">
            <h3 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-white">
              {t('settings.emailTemplates')}
            </h3>
            <p className="mb-5 text-xs text-zinc-400">{t('settings.templateVariables', { name: '{name}', order: '{order}', amount: '{amount}' })}</p>
            <div className="space-y-5">
              {emailKeys.map((key) => (
                <div key={key}>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                    {t(`settings.${key}`) ?? key}
                  </label>
                  <input
                    type="text"
                    defaultValue={settings.emailTemplates[key].subject}
                    onChange={(event) => updateEmailTemplates(key, { subject: event.target.value })}
                    className="admin-input mb-2"
                    placeholder={t('settings.subject')}
                  />
                  <textarea
                    rows={2}
                    defaultValue={settings.emailTemplates[key].body}
                    onChange={(event) => updateEmailTemplates(key, { body: event.target.value })}
                    className="admin-input resize-none"
                    placeholder={t('settings.body')}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="admin-card p-6">
            <h3 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-white">
              {t('settings.smsTemplates')}
            </h3>
            <div className="space-y-5">
              {smsKeys.map((key) => (
                <div key={key}>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                    {t(`settings.${key}`) ?? key}
                  </label>
                  <textarea
                    rows={2}
                    defaultValue={settings.smsTemplates[key].body}
                    onChange={(event) => updateSmsTemplates(key, { body: event.target.value })}
                    className="admin-input resize-none"
                  />
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <Button onClick={() => notify('saved')}>{t('common.save')}</Button>
            </div>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="admin-card max-w-3xl p-6">
          <h3 className="mb-5 text-sm font-semibold text-zinc-900 dark:text-white">
            {t('settings.notificationSettings')}
          </h3>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            <Toggle
              checked={settings.notifications.newOrder}
              onChange={(value) => updateNotifications({ newOrder: value })}
              label={t('settings.newOrder')}
            />
            <Toggle
              checked={settings.notifications.lowStock}
              onChange={(value) => updateNotifications({ lowStock: value })}
              label={t('settings.lowStock')}
            />
            <Toggle
              checked={settings.notifications.newCustomer}
              onChange={(value) => updateNotifications({ newCustomer: value })}
              label={t('settings.newCustomer')}
            />
            <Toggle
              checked={settings.notifications.newReview}
              onChange={(value) => updateNotifications({ newReview: value })}
              label={t('settings.newReview')}
            />
            <Toggle
              checked={settings.notifications.orderCancelled}
              onChange={(value) => updateNotifications({ orderCancelled: value })}
              label={t('settings.orderCancelled')}
            />
            <Toggle
              checked={settings.notifications.systemAlerts}
              onChange={(value) => updateNotifications({ systemAlerts: value })}
              label={t('settings.systemAlerts')}
            />
          </div>
          <div className="mt-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <Button onClick={() => notify('saved')}>{t('common.save')}</Button>
          </div>
        </div>
      )}

      {tab === 'admins' && canManageAdmins && (
        <div className="max-w-3xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              {t('settings.adminsSettings')}
            </h3>
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={16} />
              {t('settings.addAdmin')}
            </Button>
          </div>
          <div className="admin-card divide-y divide-zinc-100 dark:divide-zinc-800">
            {admins.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush/20 text-xs font-semibold text-blush-dark dark:text-blush">
                  {item.name
                    .split(' ')
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-zinc-900 dark:text-white">
                    {item.name}
                    {item.id === admin?.id && (
                      <Badge tone="blue">{t('common.you') ?? 'You'}</Badge>
                    )}
                  </p>
                  <p className="truncate text-xs text-zinc-400">{item.email}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">
                    {t('settings.createdAt')}: {formatDate(item.createdAt, { language })} ·{' '}
                    {t('settings.lastLogin')}:{' '}
                    {item.lastLogin ? formatDate(item.lastLogin, { language }) : '—'}
                  </p>
                </div>
                <Badge tone={item.role === 'super_admin' ? 'violet' : item.role === 'manager' ? 'blue' : 'zinc'}>
                  {t(`settings.${item.role}`)}
                </Badge>
                {canRemove(item.id) && (
                  <button
                    type="button"
                    onClick={() => setRemoving(item)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    aria-label={t('settings.remove')}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <AddAdminModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={async (data) => {
          const result = await addAdmin(data)
          if (!result?.error) push(t('settings.adminAdded'))
          return result
        }}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={handleRemoveAdmin}
        title={t('settings.remove')}
      />
    </div>
  )
}

export default SettingsPage
