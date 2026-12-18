import type { Metadata } from 'next'

import { PageTransition } from '@/components/page-transition'
import { Capture } from '@/components/capture'
import { blockNames, blocks } from '@/lib/blocks'
import { Link } from '@/components/link'
import { alternatesOf } from '@/lib/i18n/config'
import { getLocale, getTranslate } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()

  return {
    title: t('Blocks'),
    description: t(
      'Complete map screens to copy: dashboards, trackers, globes and a store locator.',
    ),
    alternates: alternatesOf('/blocks', await getLocale()),
  }
}

export default async function BlocksPage() {
  const t = await getTranslate()

  return (
    <PageTransition>
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto max-w-[88rem] px-4 pt-10 outline-none sm:px-8"
      >
        <h1 className="text-4xl font-semibold tracking-tight">{t('Blocks')}</h1>

        <p className="mt-3 max-w-[65ch] text-lg text-muted-foreground">
          {t(
            'Complete screens made with the components. Install one, then change the data and the text.',
          )}
        </p>

        <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2">
          {blockNames.map((name) => (
            <li key={name} className="group">
              <Link href={`/blocks/${name}`} className="block">
                <Capture
                  name={name}
                  title={t(blocks[name].title)}
                  sizes="(min-width: 768px) 45vw, 100vw"
                  className="aspect-[8/5] w-full rounded-xl border object-cover"
                />

                <h2 className="mt-3 text-xl font-semibold underline-offset-4 group-hover:underline">
                  {t(blocks[name].title)}
                </h2>
              </Link>

              <p className="mt-1 max-w-[60ch] text-muted-foreground">
                {t(blocks[name].description)}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </PageTransition>
  )
}
