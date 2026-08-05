import { useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { useAdminTranslation } from '../../i18n/useAdminTranslation'
import Skeleton from './Skeleton'
import EmptyState from './EmptyState'

function SortIcon({ active, dir }) {
  if (!active) return <ChevronDown size={13} className="opacity-0 transition-opacity group-hover:opacity-40" />
  return dir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />
}

function DataTable({
  columns,
  rows = [],
  rowKey = (row) => row.id,
  onRowClick,
  onSort,
  sortKey,
  sortDir,
  page = 1,
  pageSize = 10,
  onPageChange,
  loading = false,
  emptyState,
  className = '',
  compact = false,
}) {
  const { t, language } = useAdminTranslation()
  const [internalSort, setInternalSort] = useState({ key: null, dir: 'desc' })

  const activeSortKey = sortKey ?? internalSort.key
  const activeSortDir = sortDir ?? internalSort.dir

  let visibleRows = rows
  if (activeSortKey) {
    const col = columns.find((c) => c.key === activeSortKey)
    if (col?.sortable && col?.sortValue) {
      visibleRows = [...rows].sort((a, b) => {
        const va = col.sortValue(a)
        const vb = col.sortValue(b)
        if (va === vb) return 0
        const cmp = va > vb ? 1 : -1
        return activeSortDir === 'asc' ? cmp : -cmp
      })
    }
  }

  const total = rows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, pageCount)
  const start = (safePage - 1) * pageSize
  const pageRows = onPageChange || pageSize < total ? visibleRows.slice(start, start + pageSize) : visibleRows
  const shownFrom = total === 0 ? 0 : start + 1
  const shownTo = Math.min(start + pageSize, total)

  const handleSort = (col) => {
    if (!col.sortable) return
    const nextDir =
      activeSortKey === col.key && activeSortDir === 'asc' ? 'desc' : 'asc'
    if (onSort) {
      onSort(col.key, nextDir)
    } else {
      setInternalSort({ key: col.key, dir: nextDir })
    }
  }

  return (
    <div className={['admin-card overflow-hidden', className].join(' ')}>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-800">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={[
                    'whitespace-nowrap px-4 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500',
                    compact ? 'py-2.5' : 'py-3.5',
                    col.sortable ? 'group cursor-pointer select-none' : '',
                    col.align === 'right' ? 'text-right' : 'text-left',
                  ].join(' ')}
                  onClick={() => handleSort(col)}
                >
                  <span className={col.align === 'right' ? 'inline-flex flex-row-reverse items-center gap-1' : 'inline-flex items-center gap-1'}>
                    {col.label}
                    {col.sortable && (
                      <SortIcon
                        active={activeSortKey === col.key}
                        dir={activeSortDir}
                      />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: Math.min(pageSize, 5) }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/60">
                  {columns.map((col) => (
                    <td key={col.key} className={compact ? 'px-4 py-2.5' : 'px-4 py-4'}>
                      <Skeleton className="h-4 w-full max-w-36" />
                    </td>
                  ))}
                </tr>
              ))
            ) : pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  {emptyState ?? <EmptyState compact />}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={() => onRowClick?.(row)}
                  className={[
                    'border-b border-zinc-100 transition-colors last:border-0 dark:border-zinc-800/60',
                    onRowClick
                      ? 'cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                      : '',
                  ].join(' ')}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={[
                        compact ? 'px-4 py-2.5' : 'px-4 py-4',
                        col.align === 'right' ? 'text-right' : 'text-left',
                        'whitespace-nowrap',
                      ].join(' ')}
                    >
                      {col.render ? col.render(row, language) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && total > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-100 px-4 py-3 sm:flex-row dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t('common.showing')}{' '}
            <span className="font-medium text-zinc-900 dark:text-white">{shownFrom}–{shownTo}</span>{' '}
            {t('common.of')}{' '}
            <span className="font-medium text-zinc-900 dark:text-white">
              {new Intl.NumberFormat(language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US').format(total)}
            </span>{' '}
            {t('common.results')}
          </p>
          {pageCount > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => onPageChange?.(safePage - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="min-w-16 px-2 text-center text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {safePage} / {pageCount}
              </span>
              <button
                type="button"
                disabled={safePage >= pageCount}
                onClick={() => onPageChange?.(safePage + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DataTable
