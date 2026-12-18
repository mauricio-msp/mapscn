import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Isolated } from '@/components/isolated'
import { blockNames, blocks } from '@/lib/blocks'
import { exampleNames, examples } from '@/lib/examples'

const entries = { ...examples, ...blocks }

type EntryName = keyof typeof entries

const find = (name: string) =>
  [...exampleNames, ...blockNames].find((item): item is EntryName => item === name)

export function generateStaticParams() {
  return Object.keys(entries).map((name) => ({ name }))
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/view/[name]'>): Promise<Metadata> {
  const name = find((await params).name)

  return { title: name && entries[name].title, robots: { index: false } }
}

export default async function ViewPage({ params }: PageProps<'/[lang]/view/[name]'>) {
  const name = find((await params).name)

  if (!name) notFound()

  return (
    <main className="h-dvh">
      {name in examples && <h1 className="sr-only">{entries[name].title}</h1>}

      <Isolated name={name} />
    </main>
  )
}
