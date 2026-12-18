import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { blockNames, blockPage, blocks } from '../src/lib/blocks.ts'
import type { EngineId } from '../src/lib/engine-info.ts'
import { engineSetups } from '../src/lib/engine-setup.ts'
import { components, engineFile, engineItems, toInstalledPaths } from '../src/lib/registry-items.ts'
import { site } from '../src/lib/site.ts'

interface Entry {
  name: string
  type: string
  title: string
  description: string
  dependencies?: string[]
  devDependencies?: string[]
  registryDependencies?: string[]
  envVars?: Record<string, string>
  docs?: string
  files: { path: string; type: string; target: string }[]
}

const STAGE = '.registry'
const SOURCE = 'src/registry'
const OUTPUT = 'public/r'
const UI = '@/components/ui/'

const { dependencies, devDependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
const versions: Record<string, string> = { ...dependencies, ...devDependencies }
const provided = new Set(['react', 'react-dom', 'next', 'cn'])

const owners = new Map<string, string>()

const importsOf = (file: string) =>
  [
    ...readFileSync(join(SOURCE, file), 'utf8').matchAll(
      /(?:from\s+|import\s*\(\s*|import\s+)'([^']+)'/g,
    ),
  ].map(([, specifier]) => specifier)

const resolve = (specifier: string) => {
  const base = specifier.replace('@/registry/', '')
  const file = ['', '.ts', '.tsx'].map((ending) => base + ending)

  return file.find((path) => existsSync(join(SOURCE, path)) && /\.\w+$/.test(path))!
}

const packageOf = (specifier: string) =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/')

const targetOf = (file: string) =>
  file.startsWith('engines/')
    ? `components/map/${file}`
    : file.startsWith('map/') || file.startsWith('blocks/')
      ? `components/${file}`
      : `components/map/${file}`

const stage = (path: string, content: string) => {
  const target = join(STAGE, path)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, content)
}

function collect(name: string, roots: string[], owns = true) {
  const files = new Set<string>()
  const packages = new Set<string>()
  const items = new Set<string>()
  const ui = new Set<string>()

  const visit = (file: string) => {
    if (files.has(file)) return

    const owner = owners.get(file)

    if (owner && owner !== name) {
      items.add(owner)

      return
    }

    files.add(file)
    if (owns) owners.set(file, name)

    for (const specifier of importsOf(file)) {
      if (specifier.startsWith('@/registry/')) visit(resolve(specifier))
      else if (specifier.startsWith(UI)) ui.add(specifier.slice(UI.length))
      else if (!specifier.startsWith('@/') && !specifier.startsWith('.')) {
        packages.add(packageOf(specifier))
      }
    }
  }

  roots.forEach(visit)

  for (const file of files) {
    stage(file, toInstalledPaths(readFileSync(join(SOURCE, file), 'utf8')))
  }

  const types = packages.delete('geojson') ? ['@types/geojson'] : []

  return {
    dependencies: [...packages]
      .filter((key) => !provided.has(key))
      .map((key) => `${key}@${versions[key]}`),
    devDependencies: types.map((key) => `${key}@${versions[key]}`),
    registryDependencies: [...ui, ...[...items].map((item) => `${site.namespace}/${item}`)],
    files: [...files].map((path) => ({
      path,
      type: 'registry:file',
      target: targetOf(path),
    })),
  }
}

rmSync(STAGE, { recursive: true, force: true })
rmSync(OUTPUT, { recursive: true, force: true })

const items: Entry[] = components.map(({ name, title, description, files }) => ({
  name,
  type: 'registry:component',
  title,
  description,
  ...collect(name, files),
}))

items[0].docs =
  'This item reads lib/map-engine.ts. If you do not have that file, add a setup item such as ' +
  `${site.namespace}/setup-maplibre.`

const envVars = (id: EngineId) =>
  Object.fromEntries(engineSetups[id].env.map(({ name }) => [name, '']))

for (const { id, name, title, description, files } of engineItems) {
  const { types, env } = engineSetups[id]
  const { registryDependencies, ...rest } = collect(name, files, false)

  items.push({
    name,
    type: 'registry:component',
    title,
    description,
    ...rest,
    devDependencies: [...rest.devDependencies, ...(types ? [`${types}@${versions[types]}`] : [])],
    registryDependencies,
    envVars: env.length ? envVars(id) : undefined,
  })

  const file = `lib/map-engine.${id}.ts`
  stage(file, engineFile(id))

  items.push({
    name: `setup-${id}`,
    type: 'registry:component',
    title: title.replace('engine', 'setup'),
    description: 'Everything to start: the map components, the adapter and lib/map-engine.ts.',
    registryDependencies: [`${site.namespace}/map`, `${site.namespace}/${name}`],
    files: [{ path: file, type: 'registry:file', target: 'lib/map-engine.ts' }],
  })
}

for (const name of blockNames) {
  const { title, description } = blocks[name]
  const { files, ...rest } = collect(name, [`blocks/${name}/${name}.tsx`], false)
  const page = `pages/${name}.tsx`
  stage(page, blockPage(name))

  items.push({
    name,
    type: 'registry:block',
    title,
    description,
    ...rest,
    files: [{ path: page, type: 'registry:page', target: `app/${name}/page.tsx` }, ...files],
  })
}

const registry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: site.name,
  homepage: site.url,
  items,
}

stage('registry.json', JSON.stringify(registry, null, 2))

execFileSync(
  process.execPath,
  [
    'node_modules/shadcn/dist/index.js',
    'build',
    'registry.json',
    '--cwd',
    STAGE,
    '--output',
    `../${OUTPUT}`,
  ],
  { stdio: 'inherit' },
)

console.log(items.map(({ name, files }) => `${name} (${files.length})`).join('\n'))
