import { expect, test } from '@playwright/test'

import { ready, stubTiles } from './helpers'

interface Stop {
  index: number
  html: string
  visible: boolean
  ring: boolean
}

const FOCUSABLE = 'a[href], button, input, select, textarea, iframe, [tabindex]'

const VIEWPORTS = [
  { name: '1280px', width: 1280, height: 900 },
  { name: '200% zoom', width: 640, height: 450 },
  { name: '320px', width: 320, height: 640 },
]

const PAGES = ['/', '/docs/components/markers', '/blocks', '/blocks/store-locator']

test.beforeEach(({ page }) => stubTiles(page))

for (const { name, ...viewport } of VIEWPORTS) {
  for (const path of PAGES) {
    test(`the Tab key goes through ${path} at ${name}`, async ({ page }) => {
      test.setTimeout(90_000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize(viewport)
      await page.goto(path)

      if (path === '/') await ready(page, 'maplibre')

      if (path === '/blocks/store-locator') {
        const preview = page.locator('iframe')
        await preview.scrollIntoViewIfNeeded()

        const frame = preview.contentFrame()
        await expect(frame.locator('[data-slot=map][data-engine=maplibre]')).toBeVisible()
        await expect(frame.locator('[data-slot=map-loading]')).toHaveCount(0)

        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      }

      const stops: Stop[] = []

      for (let step = 0; step < 300; step++) {
        await page.keyboard.press('Tab')

        const stop = await page.evaluate((selector) => {
          const item = document.activeElement

          if (!item || item === document.body) return null

          const box = item.getBoundingClientRect()
          const inside = item.closest('label')

          return {
            index: [...document.querySelectorAll(selector)].indexOf(item),
            html: item.outerHTML.slice(0, 120),
            visible:
              box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth,
            ring:
              item.tagName === 'IFRAME' ||
              [item, inside].some((target) => {
                if (!target) return false

                return [undefined, '::after'].some((part) => {
                  const { outlineStyle, boxShadow } = getComputedStyle(target, part)

                  return outlineStyle !== 'none' || boxShadow !== 'none'
                })
              }),
          }
        }, FOCUSABLE)

        if (!stop) break
        if (stops.length > 1 && stop.index === stops[0].index) break

        if (stop.index !== stops.at(-1)?.index) stops.push(stop)
      }

      const last = await page.evaluate(
        (selector) =>
          [...document.querySelectorAll<HTMLElement>(selector)].findLastIndex(
            (item) =>
              item.tabIndex >= 0 &&
              item.getClientRects().length > 0 &&
              getComputedStyle(item).visibility !== 'hidden',
          ),
        FOCUSABLE,
      )

      expect(stops[0].html).toContain('href="#content"')
      expect(stops.filter(({ visible }) => !visible)).toEqual([])
      expect(stops.filter(({ ring }) => !ring)).toEqual([])
      expect(Math.max(...stops.map(({ index }) => index))).toBe(last)
    })
  }
}

test('the arrow keys choose a file of the block and Tab enters its code', async ({ page }) => {
  await page.goto('/en/blocks/store-locator')

  const files = page.getByRole('tablist', { name: 'Files' })
  await files.getByRole('tab').first().focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')

  await expect(files.getByRole('tab', { selected: true })).toHaveText('data.ts')

  const panel = page.getByRole('tabpanel', { name: /data\.ts$/ })
  await expect(panel).toContainText('export const stores')

  await page.keyboard.press('Tab')
  await expect(panel).toBeFocused()
})
