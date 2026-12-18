import { readFileSync } from 'node:fs'

import { expect, test } from 'vitest'

import { engineIds } from '@/lib/engine-info'
import { engineSetups } from '@/lib/engine-setup'
import { engineFile } from '@/lib/registry-items'

test.each(engineIds)('the steps of %s name the packages and keys that the code uses', (id) => {
  const { packages, env } = engineSetups[id]
  const source = readFileSync(`src/registry/engines/${id}.ts`, 'utf8')

  for (const name of packages) expect(source).toContain(`'${name}'`)

  const used = [...engineFile(id).matchAll(/NEXT_PUBLIC_\w+/g)].map(([name]) => name)
  expect(env.map(({ name }) => name)).toEqual(used)
})
