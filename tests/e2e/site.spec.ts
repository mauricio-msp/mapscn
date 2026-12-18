import { readdirSync } from 'node:fs'
import { join } from 'node:path'

import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { chooseEngine, ready, stubTiles } from './helpers'

const docs = readdirSync('src/content/docs', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.mdx') && !file.endsWith('.en.mdx'))
  .map((file) => {
    const path = file.replaceAll('\\', '/').replace(/(\/?index)?\.mdx$/, '')

    return join('/docs', path).replaceAll('\\', '/').replace(/\/$/, '')
  })

const translated = [
  '/en',
  '/en/blocks',
  '/en/docs/basics/installation',
  '/en/docs/components/popups',
]

const pages = ['/', '/blocks', ...docs, ...translated]

const preview = (page: Page, name: string) => page.locator(`[data-preview=${name}]`)

const scrollThrough = (page: Page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((resolve) => setTimeout(resolve, 60))
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
  })

test.beforeEach(({ page }) => stubTiles(page))

for (const path of pages) {
  test(`${path} has no axe violations in light and dark`, async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto(path)
      await scrollThrough(page)
      await expect(page.locator('[data-slot=map-loading]')).toHaveCount(0)
      await page.waitForTimeout(700)

      const { violations } = await new AxeBuilder({ page }).analyze()

      expect(
        violations.map(({ id, nodes }) => [
          colorScheme,
          id,
          nodes.slice(0, 3).map(({ html }) => html),
        ]),
      ).toEqual([])
    }
  })

  test(`${path} fits a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    await page.waitForTimeout(300)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )

    expect(overflow).toBe(0)
  })
}

test('the home page changes the engine in place', async ({ page }) => {
  await page.goto('/en')
  await ready(page, 'maplibre')

  const region = page.getByRole('region', { name: 'Drive to Cascavel' })
  const marker = region.getByRole('img', { name: 'Cascavel' })

  await region.focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(800)
  const before = (await marker.boundingBox())!

  await expect(page.getByText('maplibre()')).toBeVisible()
  await page.getByRole('group', { name: 'Map engine' }).getByText('Leaflet').click()
  await ready(page, 'leaflet')

  const after = (await marker.boundingBox())!
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(2)
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(2)

  await expect(page.getByText('leaflet()')).toBeVisible()
  await expect(page).toHaveURL(/engine=leaflet/)
})

test('the engine follows the reader through the site and comes back on the next visit', async ({
  page,
}) => {
  await page.goto('/en/docs/components/routes')
  await chooseEngine(page, 'Leaflet')
  await ready(page, 'leaflet')

  await page.getByRole('link', { name: 'Arcs', exact: true }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Arcs' })).toBeVisible()
  await expect(page).toHaveURL(/engine=leaflet/)

  await page.goto('/en/docs/components/map')
  await expect(page.locator('[data-slot=map][data-engine=leaflet]').first()).toBeVisible()

  await page.goto('/en/docs/components/map?engine=maplibre')
  await expect(page.locator('[data-slot=map][data-engine=maplibre]').first()).toBeVisible()
})

test('explains why an example does not work and offers another engine', async ({ page }) => {
  await page.goto('/en/docs/components/dot-map?engine=leaflet')

  const globe = preview(page, 'dots-globe')
  await globe.scrollIntoViewIfNeeded()
  await expect(globe.getByText('Not available in Leaflet')).toBeVisible()

  await globe.getByRole('button', { name: 'Show it in MapLibre' }).click()
  await expect(globe.locator('[data-engine=maplibre]')).toBeVisible()
})

test('shows a picture, the name of the key and the code without a key', async ({ page }) => {
  test.skip(Boolean(process.env.NEXT_PUBLIC_MAPBOX_TOKEN), 'The key is set')

  await page.goto('/en/docs/components/routes?engine=mapbox')

  const route = preview(page, 'route-basic')
  await expect(route.getByText('NEXT_PUBLIC_MAPBOX_TOKEN')).toBeVisible()
  await expect(route.getByRole('img')).toBeVisible()

  const example = page.locator('[data-example=route-basic]')
  await example.getByRole('button', { name: 'Show code' }).click()
  await expect(example.getByRole('button', { name: 'Hide code' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )

  const line = example.getByText("from '@/components/map/map-route'")
  await line.scrollIntoViewIfNeeded()
  await expect(line).toBeInViewport()
})

test('never keeps more than four live maps', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 5000 })
  await page.goto('/en/docs/components/markers')
  await page.waitForTimeout(1500)

  for (const path of ['/en/docs/components/markers', '/en/docs/components/dot-map']) {
    await page.goto(path)
    await scrollThrough(page)

    expect(await page.locator('[data-preview] [data-slot=map]').count()).toBeLessThanOrEqual(4)
  }
})

test('shows the logo in the header, the footer and the menu', async ({ page }) => {
  await page.goto('/en/docs')

  const links = page.getByRole('link', { name: 'mapscn home', exact: true })
  await expect(links).toHaveCount(2)

  const ids = await page.locator('linearGradient').evaluateAll((nodes) => nodes.map(({ id }) => id))
  expect(new Set(ids).size).toBe(ids.length)

  await page.setViewportSize({ width: 320, height: 640 })
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'mapscn home', exact: true }).click()
  await expect(page).toHaveURL('/en')
  await expect(page.getByRole('dialog')).toBeHidden()
})

for (const engine of ['maplibre', 'leaflet']) {
  test(`finds the user, shows the details and hides them in ${engine}`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ longitude: -38.5267, latitude: -3.7319, accuracy: 40 })

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      await page.goto(`/en/view/controls?engine=${engine}`)
      await ready(page, engine)
      await page.getByRole('button', { name: 'Find my location' }).click()

      const dot = page.getByRole('button', { name: 'Your location' })
      await expect(dot).toBeVisible()
      await expect(page.getByText('Map centered on your location.')).toBeVisible()
      await page.waitForTimeout(2500)

      const box = (await dot.boundingBox())!
      const { width, height } = page.viewportSize()!
      expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(3)
      expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThan(3)

      await dot.click()

      const popup = page.getByRole('dialog', { name: 'Your location' })
      await expect(popup).toContainText('3.73190° S, 38.52670° W')
      await expect(popup).toContainText('Within 40 m')
      await expect(popup).toContainText(/Sunset|Sunrise/)
      await page.waitForTimeout(700)

      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(({ id, nodes }) => [id, nodes[0].html])).toEqual([])

      await popup.getByRole('button', { name: 'Hide' }).click()
      await expect(dot).toHaveCount(0)
    }
  })

  test(`folds and shows the map credits in ${engine}`, async ({ page }) => {
    await page.goto(`/en/view/map-basic?engine=${engine}`)
    await ready(page, engine)

    const button = page.getByRole('button', { name: 'Map credits' })
    const credits = page.locator('[data-slot=map-attribution]')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(credits).toBeVisible()

    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(credits).toBeHidden()

    await button.click()
    await expect(credits).toBeVisible()
  })
}

for (const { name, engine, label, options } of [
  {
    name: 'basemap-styles',
    engine: 'maplibre',
    label: 'Basemap',
    options: ['Buildings in 3D', 'Satellite', 'Topographic', 'Minimal'],
  },
  {
    name: 'basemap-tiles',
    engine: 'leaflet',
    label: 'Basemap',
    options: ['Cycling', 'Satellite', 'Streets'],
  },
]) {
  test(`${name} changes the type of map`, async ({ page }) => {
    await page.goto(`/en/view/${name}?engine=${engine}`)
    await ready(page, engine)

    for (const option of options) {
      await page.getByRole('combobox', { name: label }).click()
      await page.getByRole('option', { name: option }).click()
      await ready(page, engine)
      await expect(page.locator('[data-slot=map-error]')).toHaveCount(0)
      await expect(page.locator('[data-slot=map-attribution]')).toContainText(
        option === 'Satellite' || option === 'Topographic' ? 'USGS' : /Stub|OpenStreetMap/,
      )
    }
  })
}

test('every page of components and guides has a live example', async ({ page }) => {
  for (const path of docs.filter((item) => item !== '/docs')) {
    await page.goto(path)
    await expect(page.locator('[data-example]').first(), path).toBeVisible()
  }
})

test('says when the location is denied', async ({ page, context }) => {
  await context.clearPermissions()
  await page.goto('/en/view/controls')
  await ready(page, 'maplibre')
  await page.getByRole('button', { name: 'Find my location' }).click()
  await expect(page.getByText('Location permission was denied.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Your location' })).toHaveCount(0)
})

test('turns the map back to north in one smooth movement', async ({ page }) => {
  await page.goto('/en/view/controls')
  await ready(page, 'maplibre')

  const compass = page.getByRole('button', { name: 'Reset rotation and tilt' })
  const angle = () =>
    compass.locator('svg').evaluate((svg) => Math.abs(Number.parseFloat(svg.style.rotate)))

  await page.mouse.move(400, 300)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(520, 340, { steps: 8 })
  await page.mouse.up({ button: 'right' })
  await page.waitForTimeout(600)

  const start = await angle()
  expect(start).toBeGreaterThan(10)

  await compass.click()
  await page.waitForTimeout(150)

  const middle = await angle()
  expect(middle).toBeGreaterThan(0)
  expect(middle).toBeLessThan(start)
  await expect.poll(angle).toBeCloseTo(0, 1)
})

test('searches and opens a page with the keyboard', async ({ page }) => {
  await page.goto('/en')
  await ready(page, 'maplibre')
  await page.waitForTimeout(700)
  await page.keyboard.press('Control+k')

  const dialog = page.getByRole('dialog', { name: 'Search the documentation' })
  const input = dialog.getByRole('combobox')
  await expect(input).toBeFocused()
  await expect(dialog.getByRole('option', { name: /Markers/ })).toBeVisible()
  await expect(dialog.getByRole('option', { name: /Store Locator/ })).toBeAttached()

  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id, nodes }) => [id, nodes[0].html])).toEqual([])

  await input.fill('draggable')
  await expect(dialog.getByRole('option').first()).toContainText(/drag/i)

  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/markers/)
})

test('links to GitHub in the header and in the menu', async ({ page }) => {
  await page.goto('/en/docs')

  const link = page.getByRole('banner').getByRole('link', { name: /GitHub/ })
  await expect(link).toHaveAttribute('href', 'https://github.com/mauricio-msp/mapscn')

  for (const path of ['/', '/en']) {
    await page.setViewportSize({ width: 768, height: 640 })
    await page.goto(path)
    await expect(link).toBeVisible()
    expect((await page.getByRole('banner').boundingBox())!.height).toBeLessThan(60)
  }

  await page.setViewportSize({ width: 320, height: 640 })
  await expect(link).toBeHidden()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('dialog').getByRole('link', { name: /GitHub/ })).toBeVisible()
})

test('opens the menu on a small screen and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/en/docs')
  await ready(page, 'maplibre')
  await page.waitForTimeout(700)

  await page.getByRole('button', { name: 'Open menu' }).click()
  const dialog = page.getByRole('dialog', { name: 'Menu' })
  await expect(dialog.getByRole('link', { name: 'Clusters' })).toBeVisible()
  await page.waitForTimeout(700)

  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])

  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
})

test('remembers the theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/en')
  await page.getByRole('button', { name: 'Switch between light and dark' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)

  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('loads no vendor code on a page without maps', async ({ page }) => {
  const scripts: string[] = []

  page.on('response', async (response) => {
    if (response.request().resourceType() === 'script') {
      scripts.push(await response.text().catch(() => ''))
    }
  })

  await page.goto('/en/docs/basics/installation')
  await page.waitForLoadState('networkidle')

  expect(scripts.length).toBeGreaterThan(0)
  expect(scripts.some((code) => /maplibregl-canvas|leaflet-container/.test(code))).toBe(false)
})

test('the install steps follow the engine, and the commands follow the package manager', async ({
  page,
}) => {
  await page.goto('/en/docs/basics/installation')

  const setup = page.getByRole('tabpanel', { name: 'Mapbox' })
  await page.getByRole('tab', { name: 'Mapbox' }).click()
  await expect(setup.getByText('mapbox-gl', { exact: true })).toBeVisible()
  await expect(setup.getByText('NEXT_PUBLIC_MAPBOX_TOKEN=')).toBeVisible()
  await expect(setup.getByText(/pnpm dlx shadcn@latest add .*setup-mapbox/)).toBeVisible()

  await setup.getByRole('tab', { name: 'bun' }).click()
  await expect(setup.getByText(/bunx --bun shadcn@latest add .*setup-mapbox/)).toBeVisible()

  await page.goto('/en/docs/components/markers')
  await expect(page.getByText(/bunx --bun shadcn@latest add/).first()).toBeVisible()
  await expect(page.locator('[data-engine-hint]:visible')).toHaveCount(1)
  await expect(page.locator('[data-engine-hint]:visible')).toContainText('mapbox-gl')
})

test('a navigation animates the page and leaves the header still', async ({ page }) => {
  await page.goto('/en/docs')

  await page.evaluate(() => {
    const names = new Set<string>()
    Object.assign(window, { names })

    const start = document.startViewTransition.bind(document)
    document.startViewTransition = ((options: ViewTransitionUpdateCallback) => {
      const transition = start(options)

      void transition.ready.then(() =>
        document
          .getAnimations()
          .forEach((item) => item instanceof CSSAnimation && names.add(item.animationName)),
      )

      return transition
    }) as typeof document.startViewTransition
  })

  await page.getByRole('link', { name: 'Blocks', exact: true }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Blocks' })).toBeVisible()

  await expect
    .poll(() => page.evaluate(() => [...(window as unknown as { names: Set<string> }).names]))
    .toContain('page-rise')
})

test('shows the same page in the other language and keeps it while navigating', async ({
  page,
}) => {
  await page.goto('/en/docs/components/routes')
  await page.getByRole('link', { name: 'Português' }).click()
  await expect(page).toHaveURL(/localhost:\d+\/docs\/components\/routes/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { level: 1, name: 'Rotas' })).toBeVisible()

  await page.getByRole('link', { name: 'Arcos', exact: true }).first().click()
  await expect(page).toHaveURL(/localhost:\d+\/docs\/components\/arcs/)

  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(/\/en\/docs\/components\/arcs/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('searches in the language of the page', async ({ page }) => {
  await page.goto('/')
  await ready(page, 'maplibre')
  await page.keyboard.press('Control+k')

  const dialog = page.getByRole('dialog', { name: 'Buscar na documentação' })
  await dialog.getByRole('combobox').fill('arrastável')
  await expect(dialog.getByRole('option').first()).toContainText(/arrast/i)

  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/localhost:\d+\/docs\/components\/markers/)
})

test('keeps one address for the default language', async ({ page }) => {
  await page.goto('/pt/docs')
  await expect(page).toHaveURL(/localhost:\d+\/docs$/)
})

test('a missing page says so in the language of the address, in the middle of the screen', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  for (const { path, title, home } of [
    { path: '/nada', title: 'Este lugar não está no mapa', home: 'Voltar ao início' },
    { path: '/docs/nada', title: 'Este lugar não está no mapa', home: 'Voltar ao início' },
    {
      path: '/view/nada',
      title: 'Este lugar não está no mapa',
      home: 'Voltar ao início',
    },
    {
      path: '/en/nothing/here',
      title: 'This place is not on the map',
      home: 'Back to the home page',
    },
  ]) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 })

      const response = await page.goto(path)
      expect(response!.status()).toBe(404)

      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
      await expect(page).toHaveTitle(/^(Página não encontrada|Page not found)/)
      await expect(page.locator('meta[name=robots][content=noindex]').first()).toBeAttached()

      const { left, right, overflow } = await page.evaluate(() => {
        const box = document.querySelector('main h1')!.getBoundingClientRect()
        const { clientWidth, scrollWidth } = document.documentElement

        return {
          left: box.left,
          right: clientWidth - box.right,
          overflow: scrollWidth - clientWidth,
        }
      })

      expect(Math.abs(left - right)).toBeLessThanOrEqual(1)
      expect(overflow).toBe(0)

      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(({ id, nodes }) => [id, nodes[0]!.html])).toEqual([])
    }

    await page.getByRole('link', { name: home }).click()
    await expect(page).toHaveURL(path.startsWith('/en') ? '/en' : '/')
  }
})

test('a missing page arrives ready from the server', async ({ request }) => {
  for (const path of ['/nada', '/docs/nada', '/view/nada']) {
    const response = await request.get(path)

    expect(response.status(), path).toBe(404)
    expect(await response.text(), path).toContain('Este lugar não está no mapa')
  }
})
