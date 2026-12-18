import { loader } from 'fumadocs-core/source'
import { defineDocs } from 'fumadocs-mdx/macro'

import { blockNames, blocks } from '@/lib/blocks'
import { DEFAULT_LOCALE, locales, localize, type Locale } from '@/lib/i18n/config'
import type { Translate } from '@/lib/i18n/translate'

const docs = defineDocs({
  dir: 'src/content/docs',
})

export const source = loader({
  baseUrl: '/docs',
  i18n: {
    languages: [...locales],
    defaultLanguage: DEFAULT_LOCALE,
    hideLocale: 'default-locale',
  },
  source: docs.toFumadocsSource(),
})

export interface NavGroup {
  title: string
  pages: { title: string; url: string }[]
}

export const docsNav = (locale: Locale): NavGroup[] =>
  source.getPageTree(locale).children.flatMap((node) =>
    node.type === 'folder'
      ? [
          {
            title: String(node.name),
            pages: node.children.flatMap((child) =>
              child.type === 'page' ? [{ title: String(child.name), url: child.url }] : [],
            ),
          },
        ]
      : [],
  )

export interface SearchGroup {
  id: string
  title: string
  items: { title: string; url: string; description: string }[]
}

/** Everything the search shows before the reader types. */
export function searchGroups(locale: Locale, t: Translate): SearchGroup[] {
  const descriptions = new Map(
    source.getPages(locale).map(({ url, data }) => [url, data.description]),
  )

  return [
    ...docsNav(locale).map(({ title, pages }) => ({
      id: pages.at(-1)!.url.split('/').at(-2)!,
      title,
      items: pages.map((page) => ({ ...page, description: descriptions.get(page.url) ?? '' })),
    })),
    {
      id: 'blocks',
      title: t('Blocks'),
      items: blockNames.map((name) => ({
        title: t(blocks[name].title),
        url: localize(`/blocks/${name}`, locale),
        description: t(blocks[name].description),
      })),
    },
  ]
}
