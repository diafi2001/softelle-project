import { usePublicSettingsStore } from '../store/settingsStore'

const LANGUAGE_KEY = 'softelle-language'

export function getActiveCurrency() {
  try {
    const currency = usePublicSettingsStore.getState()?.settings?.store?.currency
    if (!currency) return null
    return currency === 'DA' ? 'DZD' : currency
  } catch {
    return null
  }
}

export function getActiveLanguage() {
  try {
    const raw = localStorage.getItem(LANGUAGE_KEY)
    if (!raw) return 'en'
    return JSON.parse(raw)?.state?.language || 'en'
  } catch {
    return 'en'
  }
}

const SYMBOLS = {
  USD: { symbol: '$', before: true },
  DZD: { symbol: 'DA', before: false },
  EUR: { symbol: '€', before: false },
}

export function dzdSymbol(language = getActiveLanguage()) {
  return language === 'ar' ? 'دج' : 'DA'
}

export function formatMoney(value, currency = getActiveCurrency(), { digits = 2, language } = {}) {
  const amount = Number(value) || 0
  const fixed = amount.toFixed(digits)
  if (!currency) return fixed
  const config = SYMBOLS[currency] ?? SYMBOLS.USD
  const symbol = currency === 'DZD' ? dzdSymbol(language) : config.symbol
  return config.before ? `${symbol}${fixed}` : `${fixed} ${symbol}`
}

export const CURRENCIES = ['USD', 'DZD', 'EUR']
