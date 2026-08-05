import { useMemo, useState } from 'react'
import {
  Bird,
  Check,
  Eye,
  ExternalLink,
  Link2,
  MessageCircle,
  Monitor,
  Megaphone,
  Search,
  Send,
  Smartphone,
  Sparkles,
  ThumbsUp,
} from 'lucide-react'
import { useAdminTranslation } from '../i18n/useAdminTranslation'
import { useProductsStore } from '../stores/productsStore'
import { useLandingStore } from '../stores/landingStore'
import { useAdminToastStore } from '../stores/toastStore'
import { PRODUCT_STATUSES } from '../constants/statuses'
import { currency } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'

function socialShare(type, url, text) {
  const encodedUrl = encodeURIComponent(url)
  const encodedText = encodeURIComponent(text)
  const links = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
    whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
    telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
  }
  return links[type]
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

function IconButton({ title, onClick, children, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={[
        'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
        danger
          ? 'text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400'
          : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function LandingPagesPage() {
  const { t, language } = useAdminTranslation()
  const products = useProductsStore((state) => state.products)
  const push = useAdminToastStore((state) => state.push)
  const enabledIds = useLandingStore((state) => state.enabledIds)
  const generate = useLandingStore((state) => state.generate)

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [previewing, setPreviewing] = useState(null)
  const [viewport, setViewport] = useState('desktop')

  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  const landingUrl = (id) => `${origin}/p/${id}`

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      if (!query) return true
      const haystack =
        `${product.id} ${product.name} ${product.sku} ${product.category}`.toLowerCase()
      return haystack.includes(query)
    })
  }, [products, search])

  const handleCopy = async (row) => {
    try {
      await copyText(landingUrl(row.id))
      push(t('landingPages.copied'))
    } catch {
      push(t('landingPages.copyFailed'))
    }
  }

  const handleGenerate = (row) => {
    generate(row.id)
    push(t('landingPages.generatedToast', { name: row.name }))
    setPreviewing(row)
  }

  const columns = [
    {
      key: 'product',
      label: t('landingPages.product'),
      sortable: true,
      sortValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.image}
            alt={row.name}
            className="h-11 w-11 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-medium text-zinc-900 dark:text-white">
              {row.name}
            </p>
            <p className="text-xs text-zinc-400">{row.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      label: t('landingPages.price'),
      sortable: true,
      sortValue: (row) => row.discountPrice ?? row.price,
      align: 'right',
      render: (row) => (
        <div className="text-right">
          <p className="font-medium text-zinc-900 dark:text-white">
            {currency(row.discountPrice ?? row.price, { language })}
          </p>
          {row.discountPrice != null && row.discountPrice > 0 && (
            <p className="text-xs text-zinc-400 line-through">
              {currency(row.price, { language })}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: t('landingPages.status'),
      render: (row) => (
        <StatusBadge status={row.status} map={PRODUCT_STATUSES} size="sm" />
      ),
    },
    {
      key: 'link',
      label: t('landingPages.link'),
      render: (row) => (
        <span className="font-mono text-xs text-zinc-400">
          /p/{row.id}
        </span>
      ),
    },
    {
      key: 'landing',
      label: t('landingPages.landingStatus'),
      render: (row) => {
        const ready = enabledIds.includes(String(row.id))
        return ready ? (
          <Badge tone="green">
            <Check size={11} className="mr-1 inline" />
            {t('landingPages.generated')}
          </Badge>
        ) : (
          <Badge tone="zinc">
            {t('landingPages.notGenerated')}
          </Badge>
        )
      },
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => {
        const url = landingUrl(row.id)
        const text = `${row.name} — ${origin}`
        const ready = enabledIds.includes(String(row.id))
        return (
          <div
            className="flex items-center justify-end gap-1"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleGenerate(row)}
              title={t('landingPages.generate')}
              aria-label={t('landingPages.generate')}
              className={[
                'flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors',
                ready
                  ? 'text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-500/10'
                  : 'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200',
              ].join(' ')}
            >
              <Sparkles size={14} />
              {ready ? t('landingPages.done') : t('landingPages.generate')}
            </button>
            <span className="mx-1 h-5 w-px bg-zinc-200 dark:bg-zinc-700" />
            <IconButton title={t('landingPages.copy')} onClick={() => handleCopy(row)}>
              <Link2 size={15} />
            </IconButton>
            <IconButton
              title={t('landingPages.shareOn', { network: 'Facebook' })}
              onClick={() => window.open(socialShare('facebook', url, text), '_blank', 'noopener,noreferrer')}
            >
              <ThumbsUp size={15} />
            </IconButton>
            <IconButton
              title={t('landingPages.shareOn', { network: 'X' })}
              onClick={() => window.open(socialShare('twitter', url, text), '_blank', 'noopener,noreferrer')}
            >
              <Bird size={15} />
            </IconButton>
            <IconButton
              title={t('landingPages.shareOn', { network: 'WhatsApp' })}
              onClick={() => window.open(socialShare('whatsapp', url, text), '_blank', 'noopener,noreferrer')}
            >
              <MessageCircle size={15} />
            </IconButton>
            <IconButton
              title={t('landingPages.shareOn', { network: 'Telegram' })}
              onClick={() => window.open(socialShare('telegram', url, text), '_blank', 'noopener,noreferrer')}
            >
              <Send size={15} />
            </IconButton>
            <span className="mx-1 h-5 w-px bg-zinc-200 dark:bg-zinc-700" />
            <IconButton title={t('landingPages.preview')} onClick={() => setPreviewing(row)}>
              <Eye size={15} />
            </IconButton>
            <IconButton
              title={t('landingPages.open')}
              onClick={() => window.open(`/p/${row.id}`, '_blank', 'noopener,noreferrer')}
            >
              <ExternalLink size={15} />
            </IconButton>
          </div>
        )
      },
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('landingPages.title')}
        subtitle={t('landingPages.subtitle')}
      />

      <div className="mb-4 flex items-start gap-3 rounded-xl border border-blush/40 bg-blush/10 px-4 py-3">
        <Megaphone size={18} className="mt-0.5 shrink-0 text-blush-dark" />
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          {t('landingPages.hint')}
        </p>
      </div>

      <div className="mb-4 max-w-md">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder={t('landingPages.search')}
            className="admin-input pl-10"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.id}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        emptyState={
          <EmptyState
            title={t('landingPages.noProducts')}
            description={t('landingPages.noProductsDesc')}
          />
        }
      />

      <Modal
        open={Boolean(previewing)}
        onClose={() => setPreviewing(null)}
        title={previewing ? previewing.name : ''}
        size="xl"
      >
        {previewing && (
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-mono text-xs text-zinc-400">
                {landingUrl(previewing.id)}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  className={[
                    'flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors',
                    viewport === 'mobile'
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                      : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800',
                  ].join(' ')}
                >
                  <Smartphone size={14} />
                  {t('landingPages.previewMobile')}
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  className={[
                    'flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors',
                    viewport === 'desktop'
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                      : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800',
                  ].join(' ')}
                >
                  <Monitor size={14} />
                  {t('landingPages.previewDesktop')}
                </button>
              </div>
            </div>
            <div
              className={[
                'mx-auto overflow-hidden rounded-xl border border-zinc-200 bg-ivory dark:border-zinc-700',
                viewport === 'mobile' ? 'max-w-[390px]' : 'w-full',
              ].join(' ')}
            >
              <iframe
                src={`/p/${previewing.id}`}
                title={previewing.name}
                className="h-[62vh] w-full"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default LandingPagesPage
