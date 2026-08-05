import { useMemo, useState } from 'react'
import { Pencil, Plus, Power, Trash2 } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useCategoriesStore } from '../stores/categoriesStore'
import { useProductsStore } from '../stores/productsStore'
import { useAdminToastStore } from '../stores/toastStore'
import { formatDate } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

function CategoryForm({ initial, onSave, onCancel }) {
  const { t } = useAdminTranslation()
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    image: initial?.image ?? '',
    banner: initial?.banner ?? '',
    seoTitle: initial?.seoTitle ?? '',
    seoDescription: initial?.seoDescription ?? '',
    active: initial?.active ?? true,
  })
  const [errors, setErrors] = useState({})

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setErrors({ name: t('categories.nameRequired') })
      return
    }
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('categories.category')} *
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          className="admin-input"
        />
        {errors.name && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
        )}
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('categories.description')}
        </label>
        <textarea
          rows={2}
          value={form.description}
          onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          className="admin-input resize-none"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('categories.image')}
        </label>
        <input
          type="text"
          value={form.image}
          onChange={(event) => setForm((prev) => ({ ...prev, image: event.target.value }))}
          className="admin-input"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('categories.seoTitle')}
        </label>
        <input
          type="text"
          value={form.seoTitle}
          onChange={(event) => setForm((prev) => ({ ...prev, seoTitle: event.target.value }))}
          className="admin-input"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('categories.seoDescription')}
        </label>
        <textarea
          rows={2}
          value={form.seoDescription}
          onChange={(event) => setForm((prev) => ({ ...prev, seoDescription: event.target.value }))}
          className="admin-input resize-none"
        />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-200">
        <input
          type="checkbox"
          checked={form.active}
          onChange={(event) => setForm((prev) => ({ ...prev, active: event.target.checked }))}
          className="h-4 w-4 accent-blush-dark"
        />
        {t('categories.active')}
      </label>
      <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 sm:flex-row sm:justify-end dark:border-zinc-800">
        <Button variant="outline" type="button" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type="submit">{t('common.save')}</Button>
      </div>
    </form>
  )
}

function CategoriesPage() {
  const { t, language } = useAdminTranslation()
  const categories = useCategoriesStore((state) => state.categories)
  const addCategory = useCategoriesStore((state) => state.addCategory)
  const updateCategory = useCategoriesStore((state) => state.updateCategory)
  const toggleActive = useCategoriesStore((state) => state.toggleActive)
  const removeCategory = useCategoriesStore((state) => state.removeCategory)
  const products = useProductsStore((state) => state.products)
  const push = useAdminToastStore((state) => state.push)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const counts = useMemo(() => {
    const map = {}
    for (const product of products) {
      map[product.category] = (map[product.category] ?? 0) + 1
    }
    return map
  }, [products])

  const handleSave = (data) => {
    if (editing) {
      updateCategory(editing.id, data)
      push(t('categories.saved'))
    } else {
      addCategory(data)
      push(t('categories.saved'))
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    removeCategory(deleting.id)
    push(t('categories.deleted'))
    setDeleting(null)
  }

  return (
    <div>
      <PageHeader
        title={t('categories.title')}
        subtitle={t('categories.subtitle')}
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus size={16} />
            {t('categories.addCategory')}
          </Button>
        }
      />

      {categories.length === 0 ? (
        <div className="admin-card">
          <EmptyState title={t('categories.noCategories')} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const count = counts[category.name] ?? 0
            return (
              <div key={category.id} className="admin-card group overflow-hidden">
                <div className="relative h-32 overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent" />
                  <Badge
                    tone={category.active ? 'green' : 'zinc'}
                    className="absolute left-3 top-3 bg-white/90 backdrop-blur dark:bg-zinc-900/80"
                  >
                    {category.active ? t('categories.active') : t('categories.deactivated')}
                  </Badge>
                  <h3 className="absolute bottom-3 left-4 text-lg font-semibold text-white">
                    {category.name}
                  </h3>
                </div>
                <div className="p-4">
                  <p className="line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">
                    {category.description}
                  </p>
                  <p className="mt-2 text-xs text-zinc-400">
                    /{category.slug} · {count} {t('categories.products')}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <span className="text-xs text-zinc-400">
                      {t('categories.created')}: {formatDate(category.createdAt, { language })}
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(category)
                          setFormOpen(true)
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                        aria-label={t('common.edit')}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(category.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                        aria-label={category.active ? t('categories.deactivate') : t('categories.activate')}
                      >
                        <Power size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(category)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        aria-label={t('common.delete')}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? t('categories.editCategory') : t('categories.addCategory')}
      >
        <CategoryForm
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
        title={t('categories.deleteConfirm')}
      />
    </div>
  )
}

export default CategoriesPage
