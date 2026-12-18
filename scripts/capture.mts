import { mkdirSync } from 'node:fs'

import { chromium } from '@playwright/test'
import sharp from 'sharp'

import { blockNames } from '../src/lib/blocks.ts'
import { enginesOf, exampleNames, type ExampleName } from '../src/lib/examples.ts'

const base = process.env.BASE_URL ?? 'http://localhost:3000/en'
const themes = (['light', 'dark'] as const).filter(
  (theme) => !process.env.THEME || process.env.THEME === theme,
)
const wanted = process.argv.slice(2)
const names = wanted.length ? wanted : ['home', ...exampleNames, ...blockNames]

mkdirSync('public/previews', { recursive: true })
mkdirSync('.github/assets', { recursive: true })

const browser = await chromium.launch()

for (const theme of themes) {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 750 },
    colorScheme: theme,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()

  for (const name of names) {
    if (name === 'home') {
      await page.setViewportSize({ width: 1280, height: 860 })
      await page.goto(base)
      await page.locator('[data-slot=map]').first().waitFor()
      await page.locator('[data-slot=map-loading]').waitFor({ state: 'detached' })
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(1200)

      await sharp(await page.screenshot())
        .webp({ quality: 82 })
        .toFile(`.github/assets/home-${theme}.webp`)

      continue
    }

    const isBlock = (blockNames as string[]).includes(name)

    const engine = isBlock ? 'maplibre' : enginesOf(name as ExampleName)[0]

    await page.setViewportSize(isBlock ? { width: 1200, height: 750 } : { width: 960, height: 600 })
    await page.goto(`${base}/view/${name}?engine=${engine}`)
    await page.locator(`[data-slot=map][data-engine=${engine}]`).waitFor()
    await page.locator('[data-slot=map-loading]').waitFor({ state: 'detached' })

    if (name === 'marker-popup') await page.getByRole('button', { name: 'Nørrebro bakery' }).click()

    await page.mouse.move(0, 0)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1200)

    const image = await page.screenshot()
    await sharp(image).webp({ quality: 78 }).toFile(`public/previews/${name}-${theme}.webp`)
  }

  await context.close()
}

await browser.close()
console.log(`${names.length} examples captured`)
