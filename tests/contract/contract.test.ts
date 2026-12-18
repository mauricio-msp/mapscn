import type { Feature, FeatureCollection } from 'geojson'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { subjects, titleOf } from './engines'

import type { LngLat, MapInstance, MountOptions } from '@/registry/map/engine'

const CENTER: LngLat = [-38.5, -3.7]
const RED: Rgb = [255, 0, 0]
const BLUE: Rgb = [0, 0, 255]

type Rgb = [number, number, number]

const settle = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))

async function pixel(at: [number, number]): Promise<Rgb> {
  const shot = await page.screenshot({ element: document.body, base64: true, save: false })
  const image = new Image()
  image.src = `data:image/png;base64,${shot}`
  await image.decode()

  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height

  const context = canvas.getContext('2d')!
  const scale = image.width / document.body.getBoundingClientRect().width

  context.drawImage(image, 0, 0)

  const [r, g, b] = context.getImageData(at[0] * scale, at[1] * scale, 1, 1).data

  return [r, g, b]
}

const near = (a: Rgb, b: Rgb) => a.every((value, index) => Math.abs(value - b[index]) < 12)

async function expectPixel(at: [number, number], color: Rgb) {
  await expect
    .poll(async () => near(await pixel(at), color), { timeout: 8000, interval: 200 })
    .toBe(true)
}

async function expectNoPixel(at: [number, number], color: Rgb) {
  await expect
    .poll(async () => near(await pixel(at), color), { timeout: 8000, interval: 200 })
    .toBe(false)
}

function square(lng: number, lat: number, size: number): FeatureCollection {
  const ring: LngLat[] = [
    [lng - size, lat - size],
    [lng + size, lat - size],
    [lng + size, lat + size],
    [lng - size, lat + size],
    [lng - size, lat - size],
  ]

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: 'square' },
        geometry: { type: 'Polygon', coordinates: [ring] },
      },
    ],
  }
}

const point = (at: LngLat): FeatureCollection => ({
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'point' },
      geometry: { type: 'Point', coordinates: at },
    },
  ],
})

const path: LngLat[] = [
  [-39, -3.7],
  [-38, -3.7],
]

const fill = (color: string) => () => ({
  fill: color,
  fillOpacity: 1,
  stroke: color,
  strokeWidth: 1,
})

describe.each(subjects.map((subject) => [titleOf(subject), subject] as const))(
  '%s',
  { concurrent: false },
  (_, { engine, missingKey, leftovers = [] }) => {
    let host: HTMLElement
    const alive: MapInstance[] = []

    const mount = async (options: Partial<MountOptions> = {}) => {
      const mounted = await engine.mount(host, {
        center: CENTER,
        zoom: 9,
        theme: 'light',
        interactive: true,
        basemap: 'default',
        gestures: 'cooperative',
        ...options,
      })
      alive.push(mounted.map)

      return mounted.map
    }

    const dot = () => {
      const el = document.createElement('div')
      el.style.cssText = 'width:20px;height:20px'

      return el
    }

    const centerOf = (el: HTMLElement) => {
      const box = el.getBoundingClientRect()
      const base = host.getBoundingClientRect()

      return [box.x - base.x + box.width / 2, box.y - base.y + box.height / 2]
    }

    const expectClose = (actual: number[], expected: number[], tolerance = 2) => {
      expect(Math.abs(actual[0] - expected[0])).toBeLessThanOrEqual(tolerance)
      expect(Math.abs(actual[1] - expected[1])).toBeLessThanOrEqual(tolerance)
    }

    beforeEach((context) => {
      context.skip(Boolean(missingKey), `Set ${missingKey}`)
      document.body.style.margin = '0'
      host = document.createElement('div')
      host.style.cssText = 'position:relative;width:600px;height:400px;overflow:hidden'
      document.body.append(host)
    })

    afterEach(() => {
      alive.splice(0).forEach((map) => map.destroy())
      host?.remove()
    })

    test('keeps the mounted viewport', async () => {
      const map = await mount()
      const { center, zoom } = map.getViewport()

      expect(center[0]).toBeCloseTo(CENTER[0], 4)
      expect(center[1]).toBeCloseTo(CENTER[1], 4)
      expect(zoom).toBeCloseTo(9, 5)
    })

    test('round-trips a fractional viewport', async () => {
      const map = await mount()
      map.setViewport({ center: [12.5, 41.9], zoom: 7.35 })

      const { center, zoom } = map.getViewport()

      expect(center[0]).toBeCloseTo(12.5, 4)
      expect(center[1]).toBeCloseTo(41.9, 4)
      expect(zoom).toBeCloseTo(7.35, 5)
    })

    test('does not drift when the viewport is read and applied again', async () => {
      const map = await mount({ zoom: 3 })
      map.setViewport({ center: [-38.41234, -3.71234] })
      await settle(100)

      for (let step = 0; step < 5; step++) map.setViewport(map.getViewport())

      const { center } = map.getViewport()

      expect(center[0]).toBeCloseTo(-38.41234, 5)
      expect(center[1]).toBeCloseTo(-3.71234, 5)
    })

    test('uses the 512px zoom scale', async () => {
      const map = await mount()
      const [west] = map.project([-38.5, -3.7])
      const [east] = map.project([-37.5, -3.7])

      expect(Math.abs(east - west - (512 * 2 ** 9) / 360)).toBeLessThanOrEqual(2)
    })

    test('projects and unprojects the same place', async () => {
      const map = await mount()
      const [lng, lat] = map.unproject([120, 310])

      expectClose(map.project([lng, lat]), [120, 310], 1)
      expectClose(map.project(CENTER), [300, 200], 1)
    })

    test('reports bounds as south-west and north-east', async () => {
      const map = await mount()
      const [[west, south], [east, north]] = map.getBounds()

      expect(west).toBeLessThan(CENTER[0])
      expect(east).toBeGreaterThan(CENTER[0])
      expect(south).toBeLessThan(CENTER[1])
      expect(north).toBeGreaterThan(CENTER[1])
    })

    test('fits bounds inside the padding', async () => {
      const map = await mount()
      map.fitBounds([path[0], [-38, -3.2]], 40)

      const [left, bottom] = map.project(path[0])
      const [right, top] = map.project([-38, -3.2])

      expect(Math.min(left, top)).toBeGreaterThanOrEqual(38)
      expect(right).toBeLessThanOrEqual(562)
      expect(bottom).toBeLessThanOrEqual(362)
    })

    test('places overlays within 2px, before and after moves', async () => {
      const map = await mount()
      const el = dot()
      const at: LngLat = [-38.3, -3.6]
      const overlay = map.addOverlay(el, at)

      await settle(100)
      expectClose(centerOf(el), map.project(at))

      map.setViewport({ center: [-38.4, -3.65], zoom: 10.4 })
      await settle()
      expectClose(centerOf(el), map.project(at))

      overlay.move([-38.45, -3.7])
      await settle(100)
      expectClose(centerOf(el), map.project([-38.45, -3.7]))
    })

    test('applies overlay anchor and offset', async () => {
      const map = await mount()
      const el = dot()
      map.addOverlay(el, CENTER, { anchor: 'bottom', offset: [5, -8] })

      await settle(100)

      const [x, y] = map.project(CENTER)
      expectClose(centerOf(el), [x + 5, y - 18])
    })

    test('keeps overlays as siblings and gives them back clean', async () => {
      const map = await mount()
      const first = dot()
      const second = dot()
      const { cssText } = first.style
      const overlay = map.addOverlay(first, CENTER)
      map.addOverlay(second, path[0])

      expect(first.parentElement).toBe(second.parentElement)
      expect(first.hasAttribute('aria-label')).toBe(false)
      expect(first.hasAttribute('role')).toBe(false)
      expect(first.hasAttribute('tabindex')).toBe(false)

      overlay.remove()

      expect(first.isConnected).toBe(false)
      expect(first.className).toBe('')
      expect(first.style.cssText).toBe(cssText)
    })

    test('draws, updates and removes a line', async () => {
      const map = await mount()
      const line = map.addLine(path, { color: 'rgb(255, 0, 0)', width: 12 })
      const at = map.project(CENTER)

      await expectPixel(at, RED)

      line.update(path, { color: 'rgb(0, 0, 255)', width: 12 })
      await expectPixel(at, BLUE)

      line.update(
        path.map(([lng]) => [lng, -3.6]),
        { color: 'rgb(0, 0, 255)', width: 12 },
      )
      await expectNoPixel(at, BLUE)
      await expectPixel(map.project([-38.5, -3.6]), BLUE)

      line.remove()
      await expectNoPixel(map.project([-38.5, -3.6]), BLUE)
    })

    test('keeps the line and its order after a theme change', async (context) => {
      const map = await mount()

      if (!map.setTheme) return context.skip('The engine has no setTheme')

      const top = map.addLine(path, { color: 'rgb(255, 0, 0)', width: 12 })
      map.addLine(path, { color: 'rgb(0, 0, 255)', width: 12 })
      top.toFront()

      const at = map.project(CENTER)
      const empty: [number, number] = [300, 60]

      await expectPixel(at, RED)
      await expectPixel(empty, [255, 255, 255])

      map.setTheme('dark')
      await expectPixel(empty, [0, 0, 0])
      await expectPixel(at, RED)
    })

    test('keeps what changed while the theme was loading', async (context) => {
      const map = await mount()

      if (!map.setTheme) return context.skip('The engine has no setTheme')

      const gone = map.addLine([path[0], [-38, -3.6]], { color: 'rgb(255, 0, 0)', width: 12 })
      const line = map.addLine(path, { color: 'rgb(255, 0, 0)', width: 12 })

      map.setTheme('dark')
      gone.remove()
      line.update(path, { color: 'rgb(0, 0, 255)', width: 12 })

      await expectPixel([300, 60], [0, 0, 0])
      await expectPixel(map.project(CENTER), BLUE)
    })

    test('stacks shapes, lines and points in fixed bands', async () => {
      const map = await mount()
      const at = map.project(CENTER)

      const dots = map.addPoints(point(CENTER), () => ({ color: 'rgb(0, 0, 255)', radius: 10 }))
      map.addLine(path, { color: 'rgb(255, 0, 0)', width: 12 })
      const shape = map.addShapes(square(...CENTER, 0.1), fill('rgb(0, 128, 0)'))
      shape.toFront()

      await expectPixel(at, BLUE)
      await expectPixel([at[0] + 25, at[1]], RED)
      await expectPixel([at[0], at[1] + 20], [0, 128, 0])

      dots.remove()
      await expectPixel(at, RED)
    })

    test('draws and removes a heatmap when the engine has one', async ({ skip }) => {
      const map = await mount()

      if (!map.addHeatmap) {
        skip(`${engine.name} has no heatmap`)

        return
      }

      const at = map.project(CENTER)
      const [feature] = point(CENTER).features
      const crowd = { ...point(CENTER), features: Array.from({ length: 20 }, () => feature) }
      const heat = map.addHeatmap(crowd, { colors: ['rgb(0, 0, 255)'], radius: 40 })

      await expectPixel(at, BLUE)
      heat.remove()
      await expectPixel(at, [255, 255, 255])
    })

    test('also reports layer clicks as map clicks, but not overlay clicks', async () => {
      const map = await mount()
      const onMap = vi.fn()
      const onLayer = vi.fn()
      map.onClick(onMap)
      map.addShapes(square(...CENTER, 0.1), fill('rgb(255, 0, 0)'), { onClick: onLayer })

      await expectPixel(map.project(CENTER), RED)
      await userEvent.click(host, { position: { x: 300, y: 200 } })

      expect(onLayer).toHaveBeenCalledTimes(1)
      expect(onMap).toHaveBeenCalledTimes(1)
    })

    test('rotates and tilts when the engine has a 3D camera', async (context) => {
      const map = await mount()

      if (!map.camera3d) return context.skip('The engine has no camera3d')

      map.camera3d.setBearing(30)
      map.camera3d.setPitch(20)

      expect(map.camera3d.getBearing()).toBeCloseTo(30, 3)
      expect(map.camera3d.getPitch()).toBeCloseTo(20, 3)

      map.camera3d.reset()
      await expect.poll(() => map.camera3d!.getBearing()).toBeCloseTo(0, 3)
      await expect.poll(() => map.camera3d!.getPitch()).toBeCloseTo(0, 3)
    })

    test('flies to a place that is far away', async () => {
      const map = await mount()

      map.setViewport({ center: [18.43, -33.95], zoom: 12 }, { animate: 'fly' })
      await expect.poll(() => map.getViewport().zoom, { timeout: 5000 }).toBeCloseTo(12, 3)

      const { center } = map.getViewport()
      expect(center[0]).toBeCloseTo(18.43, 3)
      expect(center[1]).toBeCloseTo(-33.95, 3)
    })

    test('changes projection and keeps the viewport', async (context) => {
      const map = await mount({ zoom: 4 })

      if (!map.setProjection) return context.skip('The engine has no setProjection')

      map.setProjection('globe')
      await settle()
      expect(map.getViewport().center[0]).toBeCloseTo(CENTER[0], 3)
      expectClose(map.project(CENTER), [300, 200], 1)
      map.setProjection('mercator')
    })

    test('hides the overlays of the other side of the globe', async (context) => {
      const map = await mount({ zoom: 1 })

      if (!map.setProjection) return context.skip('The engine has no setProjection')

      const front = document.createElement('div')
      const back = document.createElement('div')

      map.setProjection('globe')
      map.addOverlay(front, CENTER)
      map.addOverlay(back, [CENTER[0] > 0 ? CENTER[0] - 180 : CENTER[0] + 180, -CENTER[1]])
      await settle()

      await expect.poll(() => back.style.opacity).toBe('0')
      expect(front.style.opacity).not.toBe('0')
    })

    test('updates shapes without changing their order', async () => {
      const map = await mount()
      const at = map.project(CENTER)
      const below = map.addShapes(square(...CENTER, 0.1), fill('rgb(0, 128, 0)'))
      map.addShapes(square(...CENTER, 0.05), fill('rgb(255, 0, 0)'))

      await expectPixel(at, RED)

      below.update(square(...CENTER, 0.12), fill('rgb(0, 0, 255)'))

      await expectPixel([at[0] + 55, at[1]], BLUE)
      await expectPixel(at, RED)
    })

    test('reports the original feature on click and hover', async () => {
      const map = await mount()
      const onClick = vi.fn()
      const onHover = vi.fn()
      const data = square(...CENTER, 0.1)
      map.addShapes(data, fill('rgb(255, 0, 0)'), { onClick, onHover })

      await expectPixel(map.project(CENTER), RED)
      await userEvent.click(host, { position: { x: 300, y: 200 } })

      const [feature, at] = onClick.mock.calls[0] as [Feature, LngLat]

      expect(feature).toBe(data.features[0])
      expect(at[0]).toBeCloseTo(CENTER[0], 2)
      expect(onHover).toHaveBeenCalledWith(data.features[0], expect.anything())

      await userEvent.hover(host, { position: { x: 20, y: 20 } })
      await expect.poll(() => onHover.mock.lastCall).toEqual([null, null])
    })

    test('reports map clicks and stops after unsubscribe', async () => {
      const map = await mount()
      const onClick = vi.fn()
      const unsubscribe = map.onClick(onClick)

      await userEvent.click(host, { position: { x: 300, y: 200 } })
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onClick.mock.calls[0][0][0]).toBeCloseTo(CENTER[0], 2)

      unsubscribe()
      await settle()
      await userEvent.click(host, { position: { x: 300, y: 200 } })
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    test('notifies moves, ending with the final viewport', async () => {
      const map = await mount()
      const onMove = vi.fn()
      const onMoveEnd = vi.fn()
      map.onMove(onMove)
      const unsubscribe = map.onMoveEnd(onMoveEnd)

      map.setViewport({ zoom: 10 }, { animate: true })
      await expect.poll(() => onMoveEnd.mock.calls.length).toBeGreaterThan(0)
      expect(onMove).toHaveBeenCalled()
      expect(map.getViewport().zoom).toBeCloseTo(10, 4)

      unsubscribe()
      onMoveEnd.mockClear()
      map.setViewport({ zoom: 8 })
      expect(onMoveEnd).not.toHaveBeenCalled()
    })

    test('applies a viewport requested during a zoom animation', async () => {
      const map = await mount()

      map.setViewport({ zoom: 10 }, { animate: true })
      await settle(60)
      map.setViewport({ center: [-38.2, -3.5], zoom: 8 })
      await settle(800)

      const { center, zoom } = map.getViewport()

      expect(center[0]).toBeCloseTo(-38.2, 3)
      expect(center[1]).toBeCloseTo(-3.5, 3)
      expect(zoom).toBeCloseTo(8, 4)
    })

    test('leaves the plain wheel to the page and zooms with Ctrl', async () => {
      const map = await mount()
      const onBlocked = vi.fn()
      map.onGestureBlocked?.(onBlocked)

      const target = document.elementFromPoint(300, 200)!

      const wheel = (ctrlKey: boolean) => {
        const event = new WheelEvent('wheel', {
          deltaY: -240,
          clientX: 300,
          clientY: 200,
          ctrlKey,
          bubbles: true,
          cancelable: true,
        })
        target.dispatchEvent(event)

        return event
      }

      expect(wheel(false).defaultPrevented).toBe(false)
      await settle()
      expect(onBlocked).toHaveBeenCalledTimes(map.onGestureBlocked ? 1 : 0)
      expect(map.getViewport().zoom).toBeCloseTo(9, 4)

      expect(wheel(true).defaultPrevented).toBe(true)
      await expect.poll(() => map.getViewport().zoom).toBeGreaterThan(9.05)
    })

    test('zooms with the plain wheel when greedy', async () => {
      const map = await mount({ gestures: 'greedy' })

      document.elementFromPoint(300, 200)!.dispatchEvent(
        new WheelEvent('wheel', {
          deltaY: -240,
          clientX: 300,
          clientY: 200,
          bubbles: true,
          cancelable: true,
        }),
      )

      await expect.poll(() => map.getViewport().zoom).toBeGreaterThan(9.05)
    })

    test('adds no focus stop and no accessible name of its own', async () => {
      await mount()

      const names = host.querySelectorAll(
        '[tabindex="0"], canvas[aria-label], canvas[role], [role=region]',
      )

      expect(names).toHaveLength(0)
    })

    test('mounts without a basemap', async () => {
      const map = await mount({ basemap: 'blank' })
      map.addLine(path, { color: 'rgb(255, 0, 0)', width: 12 })

      await expectPixel(map.project(CENTER), RED)
    })

    test('follows container resizes', async () => {
      const map = await mount()
      host.style.width = '400px'

      await expect.poll(() => Math.round(map.project(map.getViewport().center)[0])).toBe(200)
    })

    test('destroy leaves nothing behind, even in the middle of an animation', async () => {
      const added: [EventTarget, string, unknown][] = []
      const originals = [window, document].map(
        (target) => [target, target.addEventListener, target.removeEventListener] as const,
      )

      for (const [target, add, remove] of originals) {
        target.addEventListener = (type: string, listener: unknown, options?: unknown) => {
          added.push([target, type, listener])
          add.call(target, type, listener as EventListener, options as boolean)
        }
        target.removeEventListener = (type: string, listener: unknown, options?: unknown) => {
          const index = added.findIndex(
            (item) => item[0] === target && item[1] === type && item[2] === listener,
          )

          if (index >= 0) added.splice(index, 1)

          remove.call(target, type, listener as EventListener, options as boolean)
        }
      }

      const errors = vi.fn()

      const before = document.body.innerHTML
      const map = await mount()
      const onMove = vi.fn()
      const el = dot()
      const overlay = map.addOverlay(el, CENTER)
      const line = map.addLine(path, { color: 'rgb(255, 0, 0)', width: 4 }, { onClick: vi.fn() })
      map.onMove(onMove)
      map.onMoveEnd(onMove)
      map.setViewport({ zoom: 10 }, { animate: true })
      await settle(60)

      window.onerror = errors
      map.destroy()
      onMove.mockClear()
      map.destroy()
      overlay.move(path[0])
      overlay.remove()
      line.update(path, { color: 'rgb(0, 0, 255)', width: 4 })
      line.toFront()
      line.remove()
      await settle(600)

      for (const [target] of originals) {
        Reflect.deleteProperty(target, 'addEventListener')
        Reflect.deleteProperty(target, 'removeEventListener')
      }
      window.onerror = null

      expect(document.body.innerHTML).toBe(before)
      expect(el.isConnected).toBe(false)
      expect(el.className).toBe('')
      expect(onMove).not.toHaveBeenCalled()
      expect(errors).not.toHaveBeenCalled()
      expect(added.map(([, type]) => type).filter((type) => !leftovers.includes(type))).toEqual([])
    })
  },
)
