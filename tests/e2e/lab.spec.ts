import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { open, readViewport, ready, region } from './helpers'

const ENGINES = ['maplibre', 'leaflet']

for (const engine of ENGINES) {
  test.describe(engine, () => {
    test('has no axe violations in light and dark', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await open(page, engine)

      const attribution = page.locator('.maplibregl-ctrl-attrib, .leaflet-control-attribution')
      await expect(attribution).toContainText(/Data from|contributors/)

      for (const theme of ['light', 'dark']) {
        await expect(attribution).toHaveCSS('background-color', 'rgb(255, 255, 255)')
        await expect(attribution.getByRole('link').first()).toHaveCSS(
          'text-decoration-line',
          'underline',
        )

        const { violations } = await new AxeBuilder({ page }).analyze()

        expect(
          violations.map(({ id, nodes }) => [theme, id, nodes.map(({ html }) => html)]),
        ).toEqual([])

        await page.getByRole('button', { name: 'Toggle theme' }).click()
        await page.waitForTimeout(500)
      }
    })

    test('pans and zooms with the keyboard, and Tab leaves the map', async ({ page }) => {
      await open(page, engine)
      const before = await readViewport(page)

      await region(page).focus()
      await page.keyboard.press('ArrowRight')
      await expect.poll(async () => (await readViewport(page)).lng).toBeGreaterThan(before.lng)
      await page.waitForTimeout(500)

      await page.keyboard.press('+')
      await expect.poll(async () => (await readViewport(page)).zoom).toBeCloseTo(before.zoom + 1, 1)

      let left = false

      for (let press = 0; press < 20 && !left; press++) {
        await page.keyboard.press('Tab')
        left = await region(page).evaluate((map) => !map.contains(document.activeElement))
      }

      expect(left).toBe(true)
    })

    test('keeps focus order equal to data order after an insertion', async ({ page }) => {
      await open(page, engine)

      const names = () =>
        page
          .locator('[data-slot=map-marker] button')
          .evaluateAll((items) => items.map((item) => item.getAttribute('aria-label')))

      expect(await names()).toEqual(['Fortaleza', 'Aquiraz', 'Cascavel'])

      await page.getByRole('button', { name: 'Middle stop' }).click()
      await expect.poll(names).toEqual(['Fortaleza', 'Eusébio', 'Aquiraz', 'Cascavel'])
    })

    test('activates markers with mouse and keyboard', async ({ page }) => {
      await open(page, engine)

      await page.getByRole('button', { name: 'Aquiraz' }).click()
      await expect(page.getByText('Aquiraz selected')).toBeVisible()

      await page.getByRole('button', { name: 'Cascavel' }).focus()
      await page.keyboard.press('Enter')
      await expect(page.getByText('Cascavel selected')).toBeVisible()
    })

    test('brings a focused marker into view', async ({ page }) => {
      await open(page, engine)
      await region(page).focus()

      for (let press = 0; press < 12; press++) {
        await page.keyboard.press('ArrowRight')
        await page.waitForTimeout(350)
      }

      const marker = page.getByRole('button', { name: 'Fortaleza' })
      await region(page).focus()
      await page.keyboard.press('Tab')
      await expect(marker).toBeFocused()

      await expect
        .poll(async () => {
          const inner = (await marker.boundingBox())!
          const outer = (await region(page).boundingBox())!

          return inner.x > outer.x && inner.x + inner.width < outer.x + outer.width
        })
        .toBe(true)
    })

    test('zooms with the wheel alone, without a warning', async ({ page }) => {
      await open(page, engine)
      const before = await readViewport(page)

      await region(page).hover({ position: { x: 100, y: 100 } })
      await page.mouse.wheel(0, 200)

      await expect.poll(async () => (await readViewport(page)).zoom).toBeLessThan(before.zoom - 0.1)
      await expect(page.locator('[data-slot=map-hint]')).toHaveAttribute('data-shown', 'false')
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
    })

    test('applies the controlled viewport and reports gestures', async ({ page }) => {
      await open(page, engine)

      await page.getByRole('button', { name: 'Zoom in' }).click()
      await expect.poll(async () => (await readViewport(page)).zoom).toBeCloseTo(10, 1)

      await page.getByRole('button', { name: 'Reset view' }).click()
      await page.waitForTimeout(500)
      expect(await readViewport(page)).toEqual({ lng: -38.37, lat: -3.93, zoom: 9 })
    })

    test('announces a denied location', async ({ page, context }) => {
      await context.clearPermissions()
      await open(page, engine)
      await page.getByRole('button', { name: 'Find my location' }).click()

      await expect(region(page).getByRole('status')).not.toBeEmpty()
    })

    test('fits a 320px screen', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      await open(page, engine)

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )

      expect(overflow).toBeLessThanOrEqual(0)
    })
  })
}

test('switching engines keeps center, zoom, markers and leaves one map', async ({ page }) => {
  await open(page, 'maplibre')
  await region(page).focus()
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(500)
  await page.keyboard.press('+')
  await page.waitForTimeout(600)

  const before = await readViewport(page)
  const marker = page.getByRole('button', { name: 'Aquiraz' })
  const spot = (await marker.boundingBox())!

  for (const engine of ['leaflet', 'maplibre']) {
    await page.getByLabel('Engine').selectOption(engine)
    await ready(page, engine)
    await page.waitForTimeout(300)

    const after = await readViewport(page)
    const moved = (await marker.boundingBox())!

    expect(after.lng).toBeCloseTo(before.lng, 3)
    expect(after.lat).toBeCloseTo(before.lat, 3)
    expect(after.zoom).toBeCloseTo(before.zoom, 2)
    expect(Math.abs(moved.x - spot.x)).toBeLessThanOrEqual(2)
    expect(Math.abs(moved.y - spot.y)).toBeLessThanOrEqual(2)
    await expect(page.locator('[data-slot=map-marker]')).toHaveCount(3)
    await expect(page.locator('[data-slot=map-surface] > *')).toHaveCount(1)
  }
})

for (const [engine, key] of [
  ['mapbox', 'NEXT_PUBLIC_MAPBOX_TOKEN'],
  ['google', 'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY'],
]) {
  test(`${engine}: names the missing key instead of failing`, async ({ page }) => {
    test.skip(Boolean(process.env[key]), `${key} is set`)

    await page.goto(`/en/lab?engine=${engine}`)
    await expect(page.getByText(key)).toBeVisible()

    const { violations } = await new AxeBuilder({ page }).analyze()

    expect(violations.map(({ id }) => id)).toEqual([])
  })
}

test('offers a retry when the basemap fails', async ({ page }) => {
  await page.route('https://tiles.openfreemap.org/**', (route) => route.abort())
  await page.goto('/en/lab?engine=maplibre')
  await expect(page.getByRole('alert').filter({ hasText: 'could not be loaded' })).toBeVisible()
  await expect(page.locator('[data-slot=map-surface] > *')).toHaveCount(0)

  await page.unroute('https://tiles.openfreemap.org/**')
  await page.route('https://tiles.openfreemap.org/**', (route) =>
    route.fulfill({ json: { version: 8, sources: {}, layers: [] } }),
  )
  await page.getByRole('button', { name: 'Try again' }).click()
  await ready(page, 'maplibre')
})
