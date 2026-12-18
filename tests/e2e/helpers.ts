import { expect, type Page } from '@playwright/test'

const TILE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4//8/AwAI/AL+p5qgoAAAAABJRU5ErkJggg==',
  'base64',
)

export async function stubTiles(page: Page) {
  await page.route('https://tiles.openfreemap.org/**', (route) => {
    const dark = route.request().url().endsWith('dark')

    return route.fulfill({
      json: {
        version: 8,
        sources: {
          stub: {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
            attribution: 'Data from <a href="https://example.com">Stub</a>',
          },
        },
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: { 'background-color': dark ? '#111111' : '#eeeeee' },
          },
          { id: 'stub', type: 'line', source: 'stub' },
        ],
      },
    })
  })

  for (const host of [
    'tile.openstreetmap.org',
    '*.tile.opentopomap.org',
    '*.tile-cyclosm.openstreetmap.fr',
    'basemap.nationalmap.gov',
  ]) {
    await page.route(`https://${host}/**`, (route) =>
      route.fulfill({ contentType: 'image/png', body: TILE }),
    )
  }
}

export async function open(page: Page, engine: string) {
  await stubTiles(page)
  await page.goto(`/lab?engine=${engine}`)
  await ready(page, engine)
}

export async function ready(page: Page, engine: string, timeout = 10_000) {
  await expect(page.locator(`[data-slot=map][data-engine=${engine}]`).first()).toBeVisible({
    timeout,
  })
  await expect(page.locator('[data-slot=map-loading]')).toHaveCount(0, { timeout })
}

export const settled = (page: Page) =>
  page.waitForFunction(() =>
    [...document.querySelectorAll('[data-slot=map]')]
      .flatMap((map) => map.getAnimations({ subtree: true }))
      .every(
        ({ playState, effect }) =>
          playState !== 'running' || effect?.getTiming().iterations === Infinity,
      ),
  )

export const region = (page: Page) => page.getByRole('region', { name: 'Delivery route' })

export async function readViewport(page: Page) {
  const text = await page.getByTestId('viewport').innerText()
  const [lng, lat, zoom] = text.match(/-?\d+\.\d+/g)!.map(Number)

  return { lng, lat, zoom }
}

export async function chooseEngine(page: Page, label: string) {
  await page.getByRole('combobox', { name: 'Engine' }).first().click()
  await page.getByRole('option', { name: label }).click()
}
