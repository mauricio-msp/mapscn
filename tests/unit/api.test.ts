import { readFileSync } from 'node:fs'

import { expect, test } from 'vitest'

import { generateApi } from '../../scripts/api.mts'

test('keeps the props tables in step with the types', { timeout: 30_000 }, () => {
  const saved = readFileSync('src/generated/api.json', 'utf8').replaceAll('\r\n', '\n')

  expect(saved, 'Run `pnpm api`.').toBe(generateApi())
})
