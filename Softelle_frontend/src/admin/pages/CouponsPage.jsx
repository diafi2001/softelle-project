import { useMemo, useState } from 'react'
import { Pencil, Plus, Power, Trash2 } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useCouponsStore } from '../stores/couponsStore'
import { useAdminToastStore } from '../stores/toastStore'
import { currency, formatDate, daysBetween } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

function CouponForm({ initial, onSave, onCancel }) {
  const { t } = useAdminTranslation()
  const [form, setForm] = useState({
    code: initial?.code ?? '',
    type: initial?.type ?? 'percent',
    value: initial?.value ?? '',
    minSpend: initial?.minSpend ?? 0,
    maxDiscount: initial?.maxDiscount ?? '',
    usageLimit: initial?.usageLimit ?? '',
    expiresAt: initial?.expiresAt ? initial.expiresAt.slice(0, 10) : '',
    active: initial?.active ?? true,
  })
  const [errors, setErrors] = useState({})

  const handleSubmit = (event) => {
    event.preventDefault()
    const errs = {}
    if (!form.code.trim()) errs.code = t('coupons.codeRequired')
    if (!(Number(form.value) > 0)) errs.value = t('coupons.valueRequired')
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    onSave({
      ...form,
      code: form.code.trim().toUpperCase(),
      value: Number(form.value),
      minSpend: Number(form.minSpend) || 0,
      maxDiscount:
        form.maxDiscount === '' || form.maxDiscount === null ? null : Number(form.maxDiscount),
      usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
      expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59`).toISOString() : null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('coupons.code')} *
          </label>
          <input
            type="text"
            value={form.code}
            onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value }))}
            className="admin-input uppercase"
            placeholder="SOFTELLE15"
          />
          {errors.code && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.code}</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('coupons.type')}
          </label>
          <select
            value={form.type}
            onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
            className="admin-input"
          >
            <option value="percent">{t('coupons.percent')}</option>
            <option value="fixed">{t('coupons.fixed')}</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('coupons.value')} *
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.value}
            onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value }))}
            className="admin-input"
          />
          {errors.value && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.value}</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('coupons.minSpend')}
          </label>
          <input
            type="number"
            min="0"
            value={form.minSpend}
            onChange={(event) => setForm((prev) => ({ ...prev, minSpend: event.target.value }))}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('coupons.maxDiscount')}
          </label>
          <input
            type="number"
            min="0"
            value={form.maxDiscount ?? ''}
            onChange={(event) => setForm((prev) => ({ ...prev, maxDiscount: event.target.value }))}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('coupons.usageLimit')}
          </label>
          <input
            type="number"
            min="0"
            value={form.usageLimit ?? ''}
            onChange={(event) => setForm((prev) => ({ ...prev, usageLimit: event.target.value }))}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('coupons.expiresAt')}
          </label>
          <input
            type="date"
            value={form.expiresAt}
            onChange={(event) => setForm((prev) => ({ ...prev, expiresAt: event.target.value }))}
            className="admin-input"
          />
        </div>
        <label className="flex items-end gap-2 pb-3 text-sm text-zinc-700 dark:text-zinc-200">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(event) => setForm((prev) => ({ ...prev, active: event.target.checked }))}
            className="h-4 w-4 accent-blush-dark"
          />
          {t('coupons.active')}
        </label>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 sm:flex-row sm:justify-end dark:border-zinc-800">
        <Button variant="outline" type="button" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type="submit">{t('common.save')}</Button>
      </div>
    </form>
  )
}

function couponStatus(coupon) {
  if (!coupon.active) return 'inactive'
  if (coupon.expiresAt && daysBetween(coupon.expiresAt) > 0) return 'expired'
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) return 'exhausted'
  return 'active'
}

const STATUS_TONE = {
  active: 'green',
  inactive: 'zinc',
  expired: 'red',
  exhausted: 'amber',
}

function CouponsPage() {
  const { t, language } = useAdminTranslation()
  const coupons = useCouponsStore((state) => state.coupons)
  const addCoupon = useCouponsStore((state) => state.addCoupon)
  const updateCoupon = useCouponsStore((state) => state.updateCoupon)
  const toggleActive = useCouponsStore((state) => state.toggleActive)
  const removeCoupon = useCouponsStore((state) => state.removeCoupon)
  const push = useAdminToastStore((state) => state.push)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [page, setPage] = useState(1)

  const rows = useMemo(
    () => coupons.map((coupon) => ({ ...coupon, computedStatus: couponStatus(coupon) })),
    [coupons],
  )

  const columns = [
    {
      key: 'code',
      label: t('coupons.code'),
      sortable: true,
      sortValue: (row) => row.code,
      render: (row) => (
        <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono text-sm font-semibold tracking-wide text-zinc-900 dark:bg-zinc-800 dark:text-white">
          {row.code}
        </span>
      ),
    },
    {
      key: 'type',
      label: t('coupons.type'),
      render: (row) => (
        <span className="text-zinc-600 dark:text-zinc-300">
          {row.type === 'percent' ? t('coupons.percent') : t('coupons.fixed')}
        </span>
      ),
    },
    {
      key: 'value',
      label: t('coupons.value'),
      sortable: true,
      sortValue: (row) => row.value,
      align: 'right',
      render: (row) => (
        <span className="font-medium text-zinc-900 dark:text-white">
          {row.type === 'percent' ? `${row.value}%` : currency(row.value, { digits: 0 })}
        </span>
      ),
    },
    {
      key: 'usage',
      label: t('coupons.usedCount'),
      align: 'right',
      render: (row) => (
        <span className="text-zinc-600 dark:text-zinc-300">
          {row.usedCount}
          {row.usageLimit != null && <span className="text-zinc-400"> / {row.usageLimit}</span>}
        </span>
      ),
    },
    {
      key: 'expires',
      label: t('coupons.expires'),
      render: (row) => (
        <span className="text-zinc-500 dark:text-zinc-400">
          {row.expiresAt ? formatDate(row.expiresAt, { language }) : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('coupons.status'),
      render: (row) => (
        <Badge tone={STATUS_TONE[row.computedStatus]}>
          {t(`coupons.${row.computedStatus}`)}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              setEditing(row)
              setFormOpen(true)
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label={t('common.edit')}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => toggleActive(row.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label={t('coupons.active')}
          >
            <Power size={15} />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(row)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            aria-label={t('common.delete')}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ]

  const handleSave = async (data) => {
    const result = editing
      ? await updateCoupon(editing.id, data)
      : await addCoupon(data)
    if (result?.ok) {
      push(t('coupons.saved'))
      setFormOpen(false)
      setEditing(null)
    } else {
      push(result?.error ?? t('coupons.saveError'), 'error')
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    const result = await removeCoupon(deleting.id)
    if (result?.ok) {
      push(t('coupons.deleted'))
      setDeleting(null)
    } else {
      push(result?.error ?? t('coupons.deleteError'), 'error')
    }
  }

  return (
    <div>
      <PageHeader
        title={t('coupons.title')}
        subtitle={t('coupons.subtitle')}
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus size={16} />
            {t('coupons.addCoupon')}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        emptyState={<EmptyState title={t('coupons.noCoupons')} />}
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? t('coupons.editCoupon') : t('coupons.addCoupon')}
      >
        <CouponForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onSave={handleSave}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={t('coupons.deleteConfirm')}
      />
    </div>
  )
}

export default CouponsPage
