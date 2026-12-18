import { expect, test } from '@playwright/test'

import { open, readViewport, region } from './helpers'

test.use({ hasTouch: true, viewport: { width: 390, height: 800 } })

for (const engine of ['maplibre', 'leaflet']) {
  test(`${engine}: one finger leaves the map still, two fingers pan it`, async ({ page }) => {
    await open(page, engine)
    const before = await readViewport(page)
    const box = (await region(page).boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    const client = await page.context().newCDPSession(page)

    const drag = async (gaps: number[]) => {
      const at = (shift: number) => gaps.map((gap, id) => ({ x: x + gap + shift, y, id }))

      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })

      for (let shift = 8; shift <= 80; shift += 8) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(shift) })
        await page.waitForTimeout(16)
      }

      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await page.waitForTimeout(600)
    }

    await drag([0])
    expect((await readViewport(page)).lng).toBeCloseTo(before.lng, 3)
    await expect(page.locator('[data-slot=map-hint]')).toContainText('two fingers')

    await drag([-60, 40])
    expect((await readViewport(page)).lng).toBeLessThan(before.lng - 0.02)
  })
}
