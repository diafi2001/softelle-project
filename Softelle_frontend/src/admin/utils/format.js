import { getActiveCurrency, getActiveLanguage, dzdSymbol } from '../../utils/money'
import { useSettingsStore } from '../stores/settingsStore'

const localeFor = (language) =>
  language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US'

export function currency(value, { digits = 2, currency: cur, language } = {}) {
  const amount = Number(value) || 0
  const fixed = amount.toFixed(digits)
  const active =
    cur ??
    getActiveCurrency() ??
    useSettingsStore.getState()?.settings?.store?.currency ??
    'USD'
  if (active === 'DZD') return `${fixed} ${dzdSymbol(language || getActiveLanguage())}`
  if (active === 'EUR') return `${fixed} €`
  return `$${fixed}`
}

export function formatNumber(value, { language = 'en' } = {}) {
  return new Intl.NumberFormat(localeFor(language)).format(Number(value) || 0)
}

export function formatDate(iso, { language = 'en', withTime = false } = {}) {
  if (!iso) return '—'
  const date = new Date(iso)
  const opts = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime
      ? { hour: '2-digit', minute: '2-digit' }
      : {}),
  }
  return new Intl.DateTimeFormat(localeFor(language), opts).format(date)
}

export function formatDateTime(iso, { language = 'en' } = {}) {
  return formatDate(iso, { language, withTime: true })
}

export function timeAgo(iso, { language = 'en' } = {}) {
  if (!iso) return '—'
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  const rtf = new Intl.RelativeTimeFormat(localeFor(language), {
    numeric: 'auto',
  })
  const ranges = [
    { limit: 60, divisor: 1, unit: 'second' },
    { limit: 3600, divisor: 60, unit: 'minute' },
    { limit: 86400, divisor: 3600, unit: 'hour' },
    { limit: 604800, divisor: 86400, unit: 'day' },
    { limit: 2592000, divisor: 604800, unit: 'week' },
    { limit: 31536000, divisor: 2592000, unit: 'month' },
    { limit: Infinity, divisor: 31536000, unit: 'year' },
  ]
  const range = ranges.find((item) => seconds < item.limit)
  return rtf.format(-Math.round(seconds / range.divisor), range.unit)
}

export function monthLabel(iso, { language = 'en' } = {}) {
  return new Intl.DateTimeFormat(localeFor(language), {
    month: 'short',
  }).format(new Date(iso))
}

export function daysBetween(from, to = Date.now()) {
  return Math.floor((new Date(to) - new Date(from)) / 86400000)
}

export function addDays(iso, days) {
  return new Date(new Date(iso).getTime() + days * 86400000)
}

export function initials(name = '') {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
