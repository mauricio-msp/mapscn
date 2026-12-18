import type { Metadata } from 'next'
import { cacheLife } from 'next/cache'
import { notFound } from 'next/navigation'

import { PageTransition } from '@/components/page-transition'
import { BlockFiles } from '@/components/block-files'
import { BlockPreview } from '@/components/block-preview'
import { Code } from '@/components/code'
import { Install } from '@/components/install'
import { readBlock } from '@/lib/block-files'
import { blockNames, blocks, type Block, type BlockName } from '@/lib/blocks'
import { Link } from '@/components/link'
import { alternatesOf } from '@/lib/i18n/config'
import { getLocale, getTranslate } from '@/lib/i18n/server'
import { missingMetadata } from '@/lib/missing-metadata'

const find = (name: string) => blockNames.find((item): item is BlockName => item === name)

export function generateStaticParams() {
  return blockNames.map((name) => ({ name }))
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/blocks/[name]'>): Promise<Metadata> {
  const name = find((await params).name)

  if (!name) return missingMetadata()

  const t = await getTranslate()
  const { title, description } = blocks[name]

  return {
    title: t(title),
    description: t(description),
    alternates: alternatesOf(`/blocks/${name}`, await getLocale()),
  }
}

async function Files({ name }: { name: BlockName }) {
  'use cache'

  cacheLife('max')

  const t = await getTranslate()
  const { files, data } = await readBlock(name)

  return (
    <>
      <BlockFiles
        files={files.map(({ path, code }) => ({
          path,
          code: <Code code={code} title={path} />,
        }))}
      />

      {data.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          {t('It also installs {files}, with the data of the example.', { files: data.join(', ') })}
        </p>
      )}
    </>
  )
}

export default async function BlockPage({ params }: PageProps<'/[lang]/blocks/[name]'>) {
  const name = find((await params).name)

  if (!name) notFound()

  const t = await getTranslate()
  const { title, description, globe }: Block = blocks[name]

  return (
    <PageTransition>
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto max-w-[88rem] space-y-10 px-4 pt-10 outline-none sm:px-8"
      >
        <div>
          <Link href="/blocks" className="text-sm underline underline-offset-4">
            {t('All blocks')}
          </Link>

          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t(title)}</h1>
          <p className="mt-3 max-w-[65ch] text-lg text-muted-foreground">{t(description)}</p>

          {globe && (
            <p className="mt-2">{t('It needs a globe, so it works in MapLibre and Mapbox.')}</p>
          )}

          <div className="max-w-2xl">
            <Install item={name} />
          </div>
        </div>

        <BlockPreview name={name} />

        <section>
          <h2 className="mb-4 text-2xl font-semibold tracking-tight">{t('Files')}</h2>
          <Files name={name} />
        </section>
      </main>
    </PageTransition>
  )
}
