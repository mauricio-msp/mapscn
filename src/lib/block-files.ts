import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { blockPage, type BlockName } from '@/lib/blocks'
import { toInstalledPaths } from '@/lib/registry-items'

/** Files of a block with the paths and imports they have after the installation. */
export async function readBlock(name: BlockName) {
  const folder = join(process.cwd(), 'src/registry/blocks', name)
  const names = await readdir(folder)
  const main = `${name}.tsx`

  const sorted = names.toSorted((a, b) => Number(b === main) - Number(a === main))

  const files = await Promise.all(
    sorted.map(async (file) => ({
      path: `components/blocks/${name}/${file}`,
      code: toInstalledPaths(await readFile(join(folder, file), 'utf8')),
    })),
  )

  const data = [
    ...new Set(
      files.flatMap(({ code }) =>
        [...code.matchAll(/@\/(components\/map\/data\/[\w-]+\.json)/g)].map(([, path]) => path),
      ),
    ),
  ]

  return { files: [...files, { path: `app/${name}/page.tsx`, code: blockPage(name) }], data }
}
