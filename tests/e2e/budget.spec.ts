import { expect, test } from '@playwright/test'

import { ready, stubTiles } from './helpers'

interface Metrics {
  lcp: number
  cls: number
}

declare global {
  interface Window {
    metrics: Metrics
  }
}

/** Phone with a slow connection and a slow processor, close to the mobile profile of Lighthouse. */
test('the home page stays inside the LCP and CLS budget on a phone', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  const session = await context.newCDPSession(page)

  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await session.send('Network.enable')
  await session.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  })

  await stubTiles(page)
  await page.addInitScript(() => {
    window.metrics = { lcp: 0, cls: 0 }

    new PerformanceObserver((list) => {
      window.metrics.lcp = list.getEntries().at(-1)!.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })

    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number
        hadRecentInput: boolean
      })[]) {
        if (!entry.hadRecentInput) window.metrics.cls += entry.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })

  test.setTimeout(60_000)
  await page.goto('/')
  await ready(page, 'maplibre', 40_000)
  await page.waitForTimeout(1000)

  const { lcp, cls } = await page.evaluate(() => window.metrics)
  test.info().annotations.push({ type: 'budget', description: `LCP ${lcp} ms, CLS ${cls}` })
  console.log(`LCP ${Math.round(lcp)} ms, CLS ${cls.toFixed(3)}`)

  expect(lcp).toBeGreaterThan(0)
  expect(lcp).toBeLessThanOrEqual(2500)
  expect(cls).toBeLessThanOrEqual(0.05)

  await context.close()
})
