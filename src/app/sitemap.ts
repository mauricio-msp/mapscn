import type { MetadataRoute } from 'next'

import { blockNames } from '@/lib/blocks'
import { site } from '@/lib/site'
import { source } from '@/lib/source'
import { DEFAULT_LOCALE, locales, localize } from '@/lib/i18n/config'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    ...source.getPages(DEFAULT_LOCALE).map(({ url }) => url),
    '/blocks',
    ...blockNames.map((name) => `/blocks/${name}`),
  ]

  return locales.flatMap((locale) =>
    paths.map((path) => ({ url: new URL(localize(path, locale), site.url).toString() })),
  )
}
