import { useMemo, useState } from 'react'
import { Link2, Pencil, Plus, Power, Trash2 } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useCollectionsStore } from '../stores/collectionsStore'
import { useAdminToastStore } from '../stores/toastStore'
import { formatDate } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

function CollectionForm({ initial, onSave, onCancel }) {
  const { t } = useAdminTranslation()
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    tagline: initial?.tagline ?? '',
    image: initial?.image ?? '',
    href: initial?.href ?? '/shop?category=',
    sortOrder: initial?.sortOrder ?? 0,
    isActive: initial?.isActive ?? true,
  })
  const [errors, setErrors] = useState({})

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setErrors({ name: t('collections.nameRequired') })
      return
    }
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('collections.name')} *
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
          {t('collections.tagline')}
        </label>
        <input
          type="text"
          value={form.tagline}
          onChange={(event) => setForm((prev) => ({ ...prev, tagline: event.target.value }))}
          className="admin-input"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('collections.image')}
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
          {t('collections.href')}
        </label>
        <input
          type="text"
          value={form.href}
          onChange={(event) => setForm((prev) => ({ ...prev, href: event.target.value }))}
          className="admin-input"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('collections.sortOrder')}
        </label>
        <input
          type="number"
          value={form.sortOrder}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, sortOrder: Number(event.target.value) }))
          }
          className="admin-input"
        />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-200">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))}
          className="h-4 w-4 accent-blush-dark"
        />
        {t('collections.active')}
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

function CollectionsPage() {
  const { t, language } = useAdminTranslation()
  const collections = useCollectionsStore((state) => state.collections)
  const addCollection = useCollectionsStore((state) => state.addCollection)
  const updateCollection = useCollectionsStore((state) => state.updateCollection)
  const toggleActive = useCollectionsStore((state) => state.toggleActive)
  const removeCollection = useCollectionsStore((state) => state.removeCollection)
  const push = useAdminToastStore((state) => state.push)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const sorted = useMemo(
    () =>
      [...collections].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name),
      ),
    [collections],
  )

  const handleSave = (data) => {
    if (editing) {
      updateCollection(editing.id, data)
      push(t('collections.saved'))
    } else {
      addCollection(data)
      push(t('collections.saved'))
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    removeCollection(deleting.id)
    push(t('collections.deleted'))
    setDeleting(null)
  }

  return (
    <div>
      <PageHeader
        title={t('collections.title')}
        subtitle={t('collections.subtitle')}
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus size={16} />
            {t('collections.addCollection')}
          </Button>
        }
      />

      {collections.length === 0 ? (
        <div className="admin-card">
          <EmptyState title={t('collections.noCollections')} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((collection) => (
            <div key={collection.id} className="admin-card group overflow-hidden">
              <div className="relative h-32 overflow-hidden">
                <img
                  src={collection.image}
                  alt={collection.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent" />
                <Badge
                  tone={collection.isActive ? 'green' : 'zinc'}
                  className="absolute left-3 top-3 bg-white/90 backdrop-blur dark:bg-zinc-900/80"
                >
                  {collection.isActive ? t('collections.active') : t('collections.deactivated')}
                </Badge>
                <h3 className="absolute bottom-3 left-4 text-lg font-semibold text-white">
                  {collection.name}
                </h3>
              </div>
              <div className="p-4">
                <p className="line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">
                  {collection.tagline}
                </p>
                <p className="mt-2 flex items-center gap-1 truncate font-mono text-xs text-zinc-400">
                  <Link2 size={12} />
                  {collection.href}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <span className="text-xs text-zinc-400">
                    {t('collections.created')}: {formatDate(collection.createdAt, { language })}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(collection)
                        setFormOpen(true)
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                      aria-label={t('common.edit')}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(collection.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                      aria-label={
                        collection.isActive ? t('collections.deactivate') : t('collections.activate')
                      }
                    >
                      <Power size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(collection)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                      aria-label={t('common.delete')}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? t('collections.editCollection') : t('collections.addCollection')}
      >
        <CollectionForm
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
        title={t('collections.deleteConfirm')}
      />
    </div>
  )
}

export default CollectionsPage
