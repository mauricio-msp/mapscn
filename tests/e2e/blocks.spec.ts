import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { blockNames, blocks, type Block } from '../../src/lib/blocks'

import { chooseEngine, ready, stubTiles } from './helpers'

test.beforeEach(({ page }) => stubTiles(page))

for (const name of blockNames) {
  const { title, globe }: Block = blocks[name]

  test(`${name} has no axe violations, alone and on its page`, async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })

      await page.goto(`/en/view/${name}`)
      await ready(page, 'maplibre')
      await page.waitForTimeout(400)

      const alone = await new AxeBuilder({ page }).analyze()

      await page.goto(`/en/blocks/${name}`)
      await expect(page.getByTitle(`${title} preview`)).toBeVisible()

      const around = await new AxeBuilder({ page }).exclude('iframe').analyze()

      expect(
        [...alone.violations, ...around.violations].map(({ id, nodes }) => [
          colorScheme,
          id,
          nodes.slice(0, 3).map(({ html }) => html),
        ]),
      ).toEqual([])
    }
  })

  test(`${name} fits 320px, and shows the whole map at every preview width`, async ({ page }) => {
    for (const width of [320, 375, 768, 1200]) {
      await page.setViewportSize({ width, height: 700 })
      await page.goto(`/en/view/${name}`)
      await ready(page, 'maplibre')

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      const map = (await page.locator('[data-slot=map]').boundingBox())!

      expect(overflow, `${width}px`).toBe(0)
      expect(map.height, `${width}px`).toBeGreaterThanOrEqual(200)
    }
  })

  test(`${name} in Leaflet`, async ({ page }) => {
    if (globe) {
      await page.goto(`/en/blocks/${name}?engine=leaflet`)
      await expect(page.getByText('Not available in Leaflet')).toBeVisible()
      await expect(page.locator('iframe')).toHaveCount(0)

      return
    }

    const errors: string[] = []
    page.on('pageerror', ({ message }) => errors.push(message))

    await page.goto(`/en/view/${name}?engine=leaflet`)
    await ready(page, 'leaflet')
    expect(errors).toEqual([])
  })
}

test('the frame follows the width, the engine and the theme of the page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/en/blocks/store-locator')

  const frame = page.frameLocator('iframe')
  await expect(frame.locator('[data-slot=map][data-engine=maplibre]')).toBeVisible()

  await page.getByRole('group', { name: 'Preview width' }).getByText('Phone').click()
  await expect
    .poll(async () => (await page.locator('iframe').boundingBox())!.width)
    .toBeLessThanOrEqual(375)

  await page.getByRole('button', { name: 'Switch between light and dark' }).click()
  await expect(frame.locator('html')).toHaveClass(/dark/)

  await chooseEngine(page, 'Leaflet')
  await expect(frame.locator('[data-slot=map][data-engine=leaflet]')).toBeVisible()
})

test('the globe turns, and the button pauses it', async ({ page }) => {
  await page.goto('/en/view/realtime-visitors')
  await ready(page, 'maplibre')

  const marker = page.locator('[data-slot=map-marker]').first()
  const place = () => marker.evaluate((item) => item.getBoundingClientRect().x)

  const start = await place()
  await expect.poll(place).not.toBe(start)

  await page.getByRole('button', { name: 'Pause rotation' }).click()
  await page.waitForTimeout(200)
  const stopped = await place()
  await page.waitForTimeout(500)
  expect(await place()).toBe(stopped)
})

test('the globe starts still when the reader prefers reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en/view/realtime-visitors')
  await ready(page, 'maplibre')
  await expect(page.getByRole('button', { name: 'Rotate', exact: true })).toBeVisible()
})

test('the store search updates the map and the list together', async ({ page }) => {
  await page.goto('/en/view/store-locator')
  await ready(page, 'maplibre')

  await page.getByLabel('Name or area').fill('belem')
  await expect(page.getByText('1 store', { exact: true })).toBeVisible()
  await expect(page.locator('[data-slot=map-marker]')).toHaveCount(1)
  await expect(page.getByRole('list', { name: 'Stores' }).getByRole('button')).toHaveCount(1)

  await page.getByLabel('Name or area').fill('zzz')
  await expect(page.getByText('No store matches.')).toBeVisible()
})
