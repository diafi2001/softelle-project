import { useMemo, useRef, useState } from 'react'
import { Copy, Eye, Loader2, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useProductsStore } from '../stores/productsStore'
import { useCategoriesStore } from '../stores/categoriesStore'
import { useAdminToastStore } from '../stores/toastStore'
import { useAdminAuthStore } from '../stores/adminAuthStore'
import { PRODUCT_STATUSES } from '../constants/statuses'
import { currency } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import Button from '../components/ui/Button'
import StatusBadge from '../components/ui/StatusBadge'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

const STOCK_LEVELS = [
  { key: 'all', label: 'allStock' },
  { key: 'in', label: 'inStock' },
  { key: 'low', label: 'low' },
  { key: 'out', label: 'out' },
]

function ProductForm({ initial, categories, onSave, onCancel }) {
  const { t } = useAdminTranslation()
  const push = useAdminToastStore((state) => state.push)
  const fileRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    category: initial?.category ?? categories[0]?.name ?? '',
    brand: initial?.brand ?? 'Softelle',
    price: initial?.price ?? '',
    discountPrice: initial?.discountPrice ?? '',
    stock: initial?.stock ?? 0,
    reserved: initial?.reserved ?? 0,
    status: initial?.status ?? 'active',
    image: initial?.image ?? '',
    featured: initial?.featured ?? false,
    gallery: initial?.gallery?.length ? initial.gallery : initial?.image ? [initial.image] : [],
    bestSeller: initial?.bestSeller ?? false,
    newArrival: initial?.newArrival ?? false,
    flashSale: initial?.flashSale ?? false,
  })
  const [colors, setColors] = useState(
    initial?.colors?.map((color) => ({ ...color })) ?? [],
  )
  const [sizes, setSizes] = useState(initial?.sizes ?? [])
  const [name, setName] = useState('')
  const [color, setColor] = useState({ name: '', hex: '#d4a7a0' })
  const [galleryInput, setGalleryInput] = useState('')
  const [errors, setErrors] = useState({})

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const addGalleryImage = () => {
    const url = galleryInput.trim()
    if (!url) return
    setForm((prev) => ({ ...prev, gallery: [...prev.gallery, url], image: prev.gallery[0] || url }))
    setGalleryInput('')
  }

  const removeGalleryImage = (index) => {
    setForm((prev) => {
      const gallery = prev.gallery.filter((_, i) => i !== index)
      return { ...prev, gallery, image: gallery[0] || '' }
    })
  }

  const makePrimaryImage = (index) => {
    setForm((prev) => {
      const gallery = [...prev.gallery]
      const [selected] = gallery.splice(index, 1)
      return { ...prev, gallery: [selected, ...gallery], image: selected }
    })
  }

  const uploadImage = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const token = useAdminAuthStore.getState().session?.token
      const formData = new FormData()
      formData.append('file', file)
      const response = await fetch('/api/uploads/product', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.message ?? 'upload failed')
      }
      const data = await response.json()
      setForm((prev) => ({
        ...prev,
        gallery: [...prev.gallery, data.url],
        image: prev.gallery[0] || data.url,
      }))
      push(t('products.uploadSuccess'))
    } catch (error) {
      push(error.message === 'upload failed' ? t('products.uploadError') : error.message, 'error')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = t('products.nameRequired')
    if (!(Number(form.price) > 0)) errs.price = t('products.priceValidation')
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    onSave({
      ...form,
      image: form.gallery[0] || '',
      gallery: form.gallery.filter((url) => url.trim()),
      price: Number(form.price),
      discountPrice: form.discountPrice === '' || form.discountPrice === null ? null : Number(form.discountPrice),
      stock: Number(form.stock) || 0,
      reserved: Number(form.reserved) || 0,
      colors,
      sizes,
    })
  }

  const addColor = () => {
    if (!color.name.trim()) return
    setColors((prev) => [...prev, { ...color, name: color.name.trim() }])
    setColor({ name: '', hex: '#d4a7a0' })
  }

  const addSize = () => {
    if (!name.trim()) return
    setSizes((prev) => [...prev, name.trim()])
    setName('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('products.name')} *
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(event) => set('name', event.target.value)}
          className="admin-input"
        />
        {errors.name && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('products.description')}
        </label>
        <textarea
          value={form.description}
          onChange={(event) => set('description', event.target.value)}
          rows={3}
          className="admin-input resize-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.category')}
          </label>
          <select
            value={form.category}
            onChange={(event) => set('category', event.target.value)}
            className="admin-input"
          >
            {categories.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.brand')}
          </label>
          <input
            type="text"
            value={form.brand}
            onChange={(event) => set('brand', event.target.value)}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.price')} *
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(event) => set('price', event.target.value)}
            className="admin-input"
          />
          {errors.price && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.price}</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.discountPrice')}
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.discountPrice ?? ''}
            onChange={(event) => set('discountPrice', event.target.value)}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.stockQuantity')}
          </label>
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(event) => set('stock', event.target.value)}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.reservedStock')}
          </label>
          <input
            type="number"
            min="0"
            value={form.reserved}
            onChange={(event) => set('reserved', event.target.value)}
            className="admin-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.status')}
          </label>
          <select
            value={form.status}
            onChange={(event) => set('status', event.target.value)}
            className="admin-input"
          >
            {Object.keys(PRODUCT_STATUSES).map((key) => (
              <option key={key} value={key}>
                {t(`statuses.${key}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {t('products.images')} *
          </label>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={galleryInput}
                onChange={(event) => setGalleryInput(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && (event.preventDefault(), addGalleryImage())}
                placeholder="https://…"
                className="admin-input"
              />
              <Button variant="outline" type="button" onClick={addGalleryImage}>
                <Plus size={15} />
                {t('common.add')}
              </Button>
              <Button
                variant="outline"
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                {uploading ? t('products.uploading') : t('products.uploadImage')}
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={uploadImage}
              />
            </div>
            <p className="text-[11px] text-zinc-400">
              JPG · PNG · WebP — max 8 Mo — automatiquement optimisé (WebP)
            </p>
          </div>
          {form.gallery.length > 0 && (
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {form.gallery.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  className="group relative overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700"
                >
                  <img
                    src={url}
                    alt={`${t('products.gallery')} ${index + 1}`}
                    className="h-24 w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                  {index === 0 && (
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-blush-dark/90 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      {t('products.featured')}
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-black/40 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {index !== 0 && (
                      <button
                        type="button"
                        onClick={() => makePrimaryImage(index)}
                        className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-zinc-800 hover:bg-white"
                      >
                        {t('products.primaryImage')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(index)}
                      aria-label={t('products.removeImage')}
                      className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-red-600 hover:bg-white"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-1.5 text-[11px] text-zinc-400">
            {t('products.multipleImages')} · {t('products.gallery')}: {form.gallery.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { key: 'featured', label: t('products.featured') },
          { key: 'bestSeller', label: t('products.bestSeller') },
          { key: 'newArrival', label: t('products.newArrival') },
          { key: 'flashSale', label: t('products.flashSale') },
        ].map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <input
              type="checkbox"
              checked={form[item.key]}
              onChange={(event) => set(item.key, event.target.checked)}
              className="h-4 w-4 accent-blush-dark"
            />
            {item.label}
          </label>
        ))}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('products.colors')}
        </label>
        <div className="flex flex-wrap gap-2">
          {colors.map((item, index) => (
            <span
              key={`${item.name}-${index}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <span className="h-3 w-3 rounded-full ring-1 ring-zinc-300" style={{ background: item.hex }} />
              {item.name}
              <button
                type="button"
                onClick={() => setColors((prev) => prev.filter((_, i) => i !== index))}
                className="text-zinc-400 hover:text-red-500"
              >
                <Trash2 size={11} />
              </button>
            </span>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={color.name}
            onChange={(event) => setColor((prev) => ({ ...prev, name: event.target.value }))}
            placeholder={t('products.colorName')}
            className="admin-input flex-1"
          />
          <input
            type="color"
            value={color.hex}
            onChange={(event) => setColor((prev) => ({ ...prev, hex: event.target.value }))}
            className="h-11 w-14 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <Button variant="outline" type="button" onClick={addColor}>
            <Plus size={15} />
            {t('products.addColor')}
          </Button>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {t('products.sizes')}
        </label>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size, index) => (
            <span
              key={`${size}-${index}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {size}
              <button
                type="button"
                onClick={() => setSizes((prev) => prev.filter((_, i) => i !== index))}
                className="text-zinc-400 hover:text-red-500"
              >
                <Trash2 size={11} />
              </button>
            </span>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && (event.preventDefault(), addSize())}
            placeholder={t('products.sizePlaceholder')}
            className="admin-input flex-1"
          />
          <Button variant="outline" type="button" onClick={addSize}>
            <Plus size={15} />
            {t('products.addSize')}
          </Button>
        </div>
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

function ProductPreview({ product, onClose }) {
  const { t, language } = useAdminTranslation()
  const [activeImage, setActiveImage] = useState(0)
  if (!product) return null

  const images = product.gallery?.length ? product.gallery : product.image ? [product.image] : []
  const discountPercent =
    product.discountPrice && product.price > 0
      ? Math.round((1 - product.discountPrice / product.price) * 100)
      : 0

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
        <div>
          {images.length > 0 ? (
            <div>
              <img
                src={images[activeImage] ?? images[0]}
                alt={product.name}
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                }}
                className="aspect-[3/4] w-full rounded-xl border border-zinc-200 object-cover dark:border-zinc-800"
              />
              {images.length > 1 && (
                <div className="mt-2 flex gap-2 overflow-x-auto">
                  {images.map((image, index) => (
                    <button
                      key={image + index}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={`h-14 w-11 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                        index === activeImage
                          ? 'border-blush-dark'
                          : 'border-zinc-200 hover:border-zinc-400 dark:border-zinc-800'
                      }`}
                    >
                      <img
                        src={image}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.style.display = 'none'
                        }}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid aspect-[3/4] w-full place-items-center rounded-xl border border-dashed border-zinc-300 text-xs text-zinc-400 dark:border-zinc-700">
              {t('products.noImage')}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              #{product.id}
            </span>
            <StatusBadge status={product.status} map={PRODUCT_STATUSES} size="sm" />
            {product.badge && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
                {product.badge}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 text-lg font-semibold text-zinc-900 dark:text-white">
            {product.name}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {product.category}
            {product.brand ? ` · ${product.brand}` : ''}
          </p>

          <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
            <span className="text-xl font-semibold text-zinc-900 dark:text-white">
              {currency(product.discountPrice ?? product.price, { language })}
            </span>
            {product.discountPrice && (
              <>
                <span className="text-sm text-zinc-400 line-through">
                  {currency(product.price, { language })}
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          <dl className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500 dark:text-zinc-400">{t('common.stock')}</dt>
              <dd className="font-medium text-zinc-900 dark:text-white">
                {product.stock} {t('common.quantity')}
              </dd>
            </div>
            {product.sku && (
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500 dark:text-zinc-400">{t('products.sku')}</dt>
                <dd className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
                  {product.sku}
                </dd>
              </div>
            )}
          </dl>

          {product.colors?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {t('products.colors')}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <span
                    key={color.name ?? color.hex}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    <span
                      className="size-3.5 rounded-full border border-zinc-300 dark:border-zinc-600"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {product.sizes?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {t('products.sizes')}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.sizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          )}

          {product.description && (
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {t('products.description')}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex justify-end border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <Button variant="outline" type="button" onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
    </div>
  )
}

function ProductsPage() {
  const { t, language } = useAdminTranslation()
  const products = useProductsStore((state) => state.products)
  const addProduct = useProductsStore((state) => state.addProduct)
  const updateProduct = useProductsStore((state) => state.updateProduct)
  const removeProduct = useProductsStore((state) => state.removeProduct)
  const duplicateProduct = useProductsStore((state) => state.duplicateProduct)
  const categories = useCategoriesStore((state) => state.categories)
  const push = useAdminToastStore((state) => state.push)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [stock, setStock] = useState('all')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [viewing, setViewing] = useState(null)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      if (query) {
        const colorText = (product.colors ?? [])
          .map((color) => `${color.name ?? ''} ${color.hex ?? ''}`)
          .join(' ')
        const haystack =
          `${product.id} ${product.name} ${product.sku} ${product.category} ${colorText}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (category !== 'all' && product.category !== category) return false
      if (status !== 'all' && product.status !== status) return false
      if (stock === 'in' && !(product.stock > 8)) return false
      if (stock === 'low' && !(product.stock > 0 && product.stock <= 8)) return false
      if (stock === 'out' && !(product.stock === 0)) return false
      return true
    })
  }, [products, search, category, status, stock])

  const columns = [
    {
      key: 'product',
      label: t('products.product'),
      sortable: true,
      sortValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.image} alt={row.name} className="h-11 w-11 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="truncate font-medium text-zinc-900 dark:text-white">{row.name}</p>
            <p className="text-xs text-zinc-400">{row.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'id',
      label: t('products.id'),
      sortable: true,
      sortValue: (row) => Number(row.id),
      render: (row) => (
        <span className="font-mono text-xs text-zinc-400">#{row.id}</span>
      ),
    },
    {
      key: 'category',
      label: t('products.category'),
      render: (row) => <span className="text-zinc-600 dark:text-zinc-300">{row.category}</span>,
    },
    {
      key: 'price',
      label: t('products.price'),
      sortable: true,
      sortValue: (row) => row.discountPrice ?? row.price,
      align: 'right',
      render: (row) => (
        <div className="text-right">
          <p className="font-medium text-zinc-900 dark:text-white">
            {currency(row.discountPrice ?? row.price, { language })}
          </p>
          {row.discountPrice && (
            <p className="text-xs text-zinc-400 line-through">
              {currency(row.price, { language })}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'stock',
      label: t('common.stock'),
      sortable: true,
      sortValue: (row) => row.stock,
      align: 'right',
      render: (row) => (
        <div className="text-right">
          <Badge tone={row.stock === 0 ? 'red' : row.stock <= 8 ? 'amber' : 'green'}>
            {row.stock === 0
              ? t('products.out')
              : row.stock <= 8
                ? t('products.low')
                : t('products.inStock')}
          </Badge>
          <p className="mt-1 text-xs text-zinc-400">
            {row.stock} {t('common.quantity')}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      label: t('products.status'),
      render: (row) => <StatusBadge status={row.status} map={PRODUCT_STATUSES} size="sm" />,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            onClick={() => setViewing(row)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label={t('common.view')}
            title={t('common.view')}
          >
            <Eye size={15} />
          </button>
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
            onClick={() => {
              duplicateProduct(row.id)
              push(t('products.duplicated'))
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label={t('products.duplicate')}
          >
            <Copy size={15} />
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

  const handleSave = (data) => {
    if (editing) {
      updateProduct(editing.id, data)
      push(t('products.saved'))
    } else {
      addProduct(data)
      push(t('products.created'))
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    removeProduct(deleting.id)
    push(t('products.deleted'))
    setDeleting(null)
  }

  return (
    <div>
      <PageHeader
        title={t('products.title')}
        subtitle={t('products.subtitle')}
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus size={16} />
            {t('products.addProduct')}
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="relative xl:col-span-2">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder={t('products.search')}
            className="admin-input pl-10"
          />
        </div>
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
            setPage(1)
          }}
          className="admin-input"
        >
          <option value="all">{t('products.allCategories')}</option>
          {categories.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setPage(1)
          }}
          className="admin-input"
        >
          <option value="all">{t('products.allStatuses')}</option>
          {Object.keys(PRODUCT_STATUSES).map((key) => (
            <option key={key} value={key}>
              {t(`statuses.${key}`)}
            </option>
          ))}
        </select>
        <select
          value={stock}
          onChange={(event) => {
            setStock(event.target.value)
            setPage(1)
          }}
          className="admin-input"
        >
          {STOCK_LEVELS.map((item) => (
            <option key={item.key} value={item.key}>
              {t(`products.${item.label}`)}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.id}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        emptyState={
          <EmptyState title={t('products.noProducts')} description={t('products.noProductsDesc')} />
        }
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? t('products.editProduct') : t('products.addProduct')}
        size="xl"
      >
        <ProductForm
          key={editing?.id ?? 'new'}
          initial={editing}
          categories={categories}
          onSave={handleSave}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? viewing.name : ''}
        size="lg"
      >
        <ProductPreview product={viewing} onClose={() => setViewing(null)} />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={t('products.deleteConfirm')}
      />
    </div>
  )
}

export default ProductsPage
