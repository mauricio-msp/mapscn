import { execSync, spawn } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { chromium } from '@playwright/test'

import { blockNames } from '../src/lib/blocks.ts'
import { components } from '../src/lib/registry-items.ts'
import { site } from '../src/lib/site.ts'

const PORT = 4873
const APP_PORT = 4874
const root = join(process.env.INSTALL_DIR ?? tmpdir(), `${site.name}-install`)
const engines = process.argv.slice(2)

const run = (command: string, cwd: string) => {
  console.log(`> ${command}`)
  execSync(command, { cwd, stdio: 'inherit', env: { ...process.env, CI: '1' } })
}

const server = spawn(process.execPath, ['scripts/serve-registry.mts', `${PORT}`], {
  stdio: 'ignore',
})

const page = `import { Map } from '@/components/map/map'
import { MapControls } from '@/components/map/map-controls'
import { MapMarker } from '@/components/map/map-marker'
import { MapRoute } from '@/components/map/map-route'

export default function Page() {
  return (
    <Map label="Test map" center={[-38.5, -3.7]} zoom={9} className="h-96">
      <MapRoute path={[[-38.6, -3.7], [-38.4, -3.8]]} />
      <MapMarker at={[-38.5, -3.7]} label="Place" />
      <MapControls />
    </Map>
  )
}
`

async function check(engine: string) {
  const cwd = join(root, engine)

  rmSync(cwd, { recursive: true, force: true, maxRetries: 5 })
  mkdirSync(root, { recursive: true })

  run(
    `pnpm dlx create-next-app@latest ${engine} --ts --tailwind --app --no-src-dir --no-linter --use-pnpm --import-alias "@/*" --disable-git --yes`,
    root,
  )
  run('pnpm dlx shadcn@latest init --defaults --yes', cwd)
  run(
    `pnpm dlx shadcn@latest registry add ${site.namespace}=http://localhost:${PORT}/r/{name}.json`,
    cwd,
  )
  run(`pnpm dlx shadcn@latest add ${site.namespace}/setup-${engine} --yes`, cwd)

  const extra = components.slice(1).map(({ name }) => `${site.namespace}/${name}`)
  run(`pnpm dlx shadcn@latest add ${extra.join(' ')} --yes`, cwd)

  run(
    `pnpm dlx shadcn@latest add ${blockNames.map((name) => `${site.namespace}/${name}`).join(' ')} --yes`,
    cwd,
  )

  writeFileSync(join(cwd, 'app/page.tsx'), page)
  console.log(readFileSync(join(cwd, 'lib/map-engine.ts'), 'utf8'))
  run('pnpm build', cwd)

  if (engine === 'mapbox' || engine === 'google') {
    console.log(`NOT VERIFIED: ${engine} compiles, but it needs a key to show a map.`)

    return
  }

  const app = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-p', `${APP_PORT}`],
    { cwd },
  )
  const browser = await chromium.launch()

  try {
    const tab = await browser.newPage()
    const errors: string[] = []
    tab.on('pageerror', (error) => errors.push(error.message))
    tab.on('console', (message) => message.type() === 'error' && errors.push(message.text()))

    await tab.goto(`http://localhost:${APP_PORT}`, { waitUntil: 'commit' }).catch(async () => {
      await tab.waitForTimeout(4000)
      await tab.goto(`http://localhost:${APP_PORT}`)
    })

    await tab.locator(`[data-slot=map][data-engine=${engine}]`).waitFor()
    await tab.locator('[data-slot=map-loading]').waitFor({ state: 'detached' })
    await tab.locator('[data-slot=map-marker]').waitFor()
    await tab.waitForTimeout(2000)
    await tab.screenshot({ path: join(root, `${engine}.png`) })

    await tab.goto(`http://localhost:${APP_PORT}/delivery-tracker`)
    await tab.locator('[data-slot=map-marker]').first().waitFor()

    if (errors.length) throw new Error(`${engine}: ${errors.join('\n')}`)

    console.log(`OK: ${engine} shows a map in a clean project.`)
  } finally {
    await browser.close()
    app.kill()
  }
}

try {
  for (const engine of engines) await check(engine)
} finally {
  server.kill()
}
