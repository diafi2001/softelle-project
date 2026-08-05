import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr', font: 'latin' },
  { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr', font: 'latin' },
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl', font: 'arabic' },
]

export const useLanguageStore = create(
  persist(
    (set, get) => ({
      language: 'en',

      setLanguage: (language) => set({ language }),

      getDir: () =>
        LANGUAGES.find((lang) => lang.code === get().language)?.dir ?? 'ltr',
    }),
    { name: 'softelle-language' },
  ),
)
