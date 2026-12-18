import { cacheLife } from 'next/cache'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { CodeContent } from '@/components/code'
import { ExampleCard } from '@/components/example-card'
import { Install } from '@/components/install'
import { examples, type ExampleName } from '@/lib/examples'
import { toInstalledPaths } from '@/lib/registry-items'

export async function Example({ name }: { name: ExampleName }) {
  'use cache'

  cacheLife('max')

  const source = await readFile(join(process.cwd(), 'src/registry/examples', `${name}.tsx`), 'utf8')

  return (
    <div data-example-block className="my-6">
      <ExampleCard name={name} code={<CodeContent code={toInstalledPaths(source)} />} />

      <Install item={examples[name].item} />
    </div>
  )
}
