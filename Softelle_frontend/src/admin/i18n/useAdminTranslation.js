import { useLanguageStore } from '../../store/languageStore'
import { translations as admin } from './translations'

export function useAdminTranslation() {
  const language = useLanguageStore((state) => state.language)

  const t = (path, vars) => {
    const dict = admin[language] ?? admin.en
    const value = path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), dict)
    if (typeof value !== 'string') {
      const fallback = path.split('.').reduce(
        (acc, key) => (acc ? acc[key] : undefined),
        admin.en,
      )
      return typeof fallback === 'string' ? fallback : path
    }
    if (!vars) return value
    return Object.entries(vars).reduce(
      (acc, [key, val]) => acc.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val)),
      value,
    )
  }

  return { t, language }
}
