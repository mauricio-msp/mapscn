import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageTransition } from '@/components/page-transition'
import { ScrollArea } from '@/components/ui/scroll-area'
import { mdxComponents } from '@/components/mdx'
import { docsNav, source } from '@/lib/source'
import { Link } from '@/components/link'
import { alternatesOf } from '@/lib/i18n/config'
import { getLocale, getTranslate } from '@/lib/i18n/server'
import { missingMetadata } from '@/lib/missing-metadata'

export async function generateStaticParams() {
  return source.getPages(await getLocale()).map(({ slugs }) => ({ slug: slugs }))
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/docs/[[...slug]]'>): Promise<Metadata> {
  const locale = await getLocale()
  const page = source.getPage((await params).slug, locale)

  if (!page) return missingMetadata()

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: alternatesOf(page.url, locale),
  }
}

export default async function DocsPage({ params }: PageProps<'/[lang]/docs/[[...slug]]'>) {
  const locale = await getLocale()
  const page = source.getPage((await params).slug, locale)

  if (!page) notFound()

  const t = await getTranslate()
  const { body: Content, toc } = await page.data.load()

  const pages = docsNav(locale).flatMap(({ pages: items }) => items)
  const position = pages.findIndex(({ url }) => url === page.url)
  const previous = pages[position - 1]
  const next = pages[position + 1]

  return (
    <PageTransition>
      <div className="grid min-w-0 gap-10 py-8 xl:grid-cols-[minmax(0,1fr)_13rem]">
        <main id="content" tabIndex={-1} className="min-w-0 outline-none">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {page.data.title}
          </h1>

          <p className="mt-3 max-w-[65ch] text-lg text-muted-foreground">{page.data.description}</p>

          <div className="prose mt-8">
            <Content components={mdxComponents} />
          </div>

          <nav
            aria-label={t('Previous and next page')}
            className="mt-16 flex flex-wrap justify-between gap-4 border-t pt-6"
          >
            {previous && (
              <Link href={previous.url} className="underline-offset-4 hover:underline">
                {t('Previous')}: <span className="font-semibold">{previous.title}</span>
              </Link>
            )}

            {next && (
              <Link href={next.url} className="ml-auto underline-offset-4 hover:underline">
                {t('Next')}: <span className="font-semibold">{next.title}</span>
              </Link>
            )}
          </nav>
        </main>

        {toc.length > 1 && (
          <nav
            aria-label={t('On this page')}
            className="sticky top-20 hidden h-fit text-sm xl:block"
          >
            <ScrollArea className="**:data-[slot=scroll-area-viewport]:max-h-[calc(100dvh-7rem)]">
              <p className="mb-2 font-medium">{t('On this page')}</p>

              <ul className="space-y-1.5">
                {toc.map(({ url, title, depth }) => (
                  <li key={url} data-nested={depth > 2} className="data-[nested=true]:pl-3">
                    <a href={url} className="text-muted-foreground hover:text-foreground">
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </nav>
        )}
      </div>
    </PageTransition>
  )
}
