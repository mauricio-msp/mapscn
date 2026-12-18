import { readdirSync } from 'node:fs'

import { expect, test } from 'vitest'

import { blockNames } from '@/lib/blocks'
import { exampleNames } from '@/lib/examples'
import { isKnownPath } from '@/lib/known-path'

const isDoc = (slugs: string[]) => slugs[0] !== 'nada'

const foldersOf = (path: string) =>
  readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap(({ name }): string[] => (name.startsWith('(') ? foldersOf(`${path}/${name}`) : [name]))

test('knows every page of the site', () => {
  const folders = foldersOf('src/app/[lang]').filter((name) => name !== 'missing')

  for (const name of folders) {
    expect(
      isKnownPath(name === 'view' ? `/view/${exampleNames[0]}` : `/${name}`, isDoc),
      name,
    ).toBe(true)
  }

  for (const path of ['/', '/docs/a/b', ...blockNames.map((name) => `/blocks/${name}`)]) {
    expect(isKnownPath(path, isDoc), path).toBe(true)
  }
})

test('refuses every other address', () => {
  for (const path of [
    '/nada',
    '/missing',
    '/view',
    '/view/nada',
    '/blocks/nada',
    '/lab/nada',
    '/docs/nada',
  ]) {
    expect(isKnownPath(path, isDoc), path).toBe(false)
  }
})
