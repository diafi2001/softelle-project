import { useCallback } from 'react'
import { useLanguageStore, LANGUAGES } from '../store/languageStore'
import { translations } from '../i18n/translations'

function lookup(obj, path) {
  return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj)
}

function interpolate(str, vars) {
  if (!vars) return str
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replace(new RegExp(`\\{${key}\\}`, 'g'), value),
    str,
  )
}

export function useTranslation() {
  const language = useLanguageStore((state) => state.language)

  const t = useCallback(
    (path, vars) => {
      if (!path || typeof path !== 'string') return ''
      const dict = translations[language] ?? translations.en
      const value = lookup(dict, path)
      if (typeof value !== 'string') {
        return lookup(translations.en, path) ?? path
      }
      return interpolate(value, vars)
    },
    [language],
  )

  const meta = LANGUAGES.find((lang) => lang.code === language) ?? LANGUAGES[0]

  return {
    t,
    language,
    dir: meta.dir,
    font: meta.font,
    languages: LANGUAGES,
    setLanguage: useLanguageStore.getState().setLanguage,
  }
}
