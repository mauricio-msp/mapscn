import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import api from '@/generated/api.json'
import sizes from '@/generated/sizes.json'
import { blocks } from '@/lib/blocks'
import { engineMatrix } from '@/lib/engine-matrix'
import { engineSetups } from '@/lib/engine-setup'
import { examples, type Example } from '@/lib/examples'
import { barePath, localize } from '@/lib/i18n/config'
import { ptContent } from '@/lib/i18n/pt-content'
import { ptUi } from '@/lib/i18n/pt-ui'
import { mainNav } from '@/lib/nav'
import { site } from '@/lib/site'

const DOCS = 'src/content/docs'

const filesOf = (folder: string) =>
  readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((file) => join(folder, file))

const sources = [...filesOf('src/app'), ...filesOf('src/components')]
  .filter((file) => file.endsWith('.tsx'))
  .map((file) => readFileSync(file, 'utf8'))

const literals = (code: string) =>
  [...code.matchAll(/\bt\(([^()]*?(?:'(?:[^'\\]|\\.)*'[^()]*?)+)\)/g)].flatMap(([, call]) =>
    [...call.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(([, text]) => text),
  )

const missing = (texts: (string | undefined)[], messages: Record<string, string>) => [
  ...new Set(texts.filter((text) => text && /^[^/]*[a-z]{2}/i.test(text) && !(text in messages))),
]

test('translates every text of the interface', () => {
  const client = sources.filter((code) => code.startsWith("'use client'")).flatMap(literals)
  const server = sources.filter((code) => !code.startsWith("'use client'")).flatMap(literals)

  expect(client.length).toBeGreaterThan(30)
  expect(missing(client, ptUi)).toEqual([])
  expect(missing(server, { ...ptUi, ...ptContent })).toEqual([])
})

test('translates the data that the site shows', () => {
  const entries: Example[] = Object.values(examples)

  const ui = [
    ...entries.flatMap(({ title, reason }) => [title, reason]),
    ...Object.values(blocks).map(({ title }) => title),
    ...mainNav.map(({ label }) => label),
    ...Object.values(engineSetups).flatMap(({ account, steps }) => [
      account?.label,
      ...steps.flatMap(({ text, link }) => [text, link?.label]),
    ]),
  ]

  const content = [
    site.description,
    ...Object.values(blocks).map(({ description }) => description),
    ...sizes.map(({ name }) => name),
    ...Object.values(api).flatMap(({ props }) => props.map(({ description }) => description)),
    ...engineMatrix.flatMap(({ feature, support }) => [
      feature,
      ...Object.values(support).map(({ note }) => note),
    ]),
  ]

  expect(missing(ui, ptUi)).toEqual([])
  expect(missing(content, { ...ptUi, ...ptContent })).toEqual([])
})

test('has every page of the documentation in both languages, with the same examples', () => {
  const pages = filesOf(DOCS).filter((file) => file.endsWith('.mdx') && !file.endsWith('.en.mdx'))
  const tags = (file: string) =>
    readFileSync(file, 'utf8').match(/<(?:Example|Install|PropsTable|EngineFile) [^>]*>/g) ?? []

  for (const page of pages) {
    expect(tags(page.replace(/\.mdx$/, '.en.mdx')), page).toEqual(tags(page))
  }
})

test('adds and removes the language of a path', () => {
  expect(localize('/', 'en')).toBe('/en')
  expect(localize('/en', 'pt')).toBe('/')
  expect(localize('/docs/components/map#props', 'en')).toBe('/en/docs/components/map#props')
  expect(localize('/en/docs', 'en')).toBe('/en/docs')
  expect(barePath('/pt/docs')).toBe('/docs')
  expect(barePath('/ptero')).toBe('/ptero')
})
