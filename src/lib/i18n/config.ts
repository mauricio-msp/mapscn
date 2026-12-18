export const locales = ['pt', 'en'] as const

export type Locale = (typeof locales)[number]

export const DEFAULT_LOCALE: Locale = 'pt'

export const localeNames: Record<Locale, string> = { en: 'English', pt: 'Português' }

export const languageTags: Record<Locale, string> = { en: 'en', pt: 'pt-BR' }

export const toLocale = (value: string | undefined): Locale =>
  locales.find((locale) => locale === value) ?? DEFAULT_LOCALE

export function barePath(path: string) {
  const [, first, ...rest] = path.split('/')

  return locales.some((locale) => locale === first) ? `/${rest.join('/')}` : path
}

export function localize(path: string, locale: Locale) {
  const bare = barePath(path)

  return locale === DEFAULT_LOCALE ? bare : `/${locale}${bare}`.replace(/\/$/, '')
}

export const alternatesOf = (path: string, locale: Locale) => ({
  canonical: localize(path, locale),
  languages: {
    ...Object.fromEntries(locales.map((item) => [languageTags[item], localize(path, item)])),
    'x-default': localize(path, DEFAULT_LOCALE),
  },
})
