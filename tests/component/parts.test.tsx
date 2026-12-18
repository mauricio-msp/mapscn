import axe from 'axe-core'
import type { Feature, FeatureCollection, Polygon } from 'geojson'
import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import '@/app/globals.css'
import { subjects } from '../contract/engines'

import { useMap } from '@/registry/map/context'
import type { LayerHandle, LngLat, MapInstance } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapArc } from '@/registry/map/map-arc'
import { MapControls } from '@/registry/map/map-controls'
import { MapCluster } from '@/registry/map/map-cluster'
import { MapDots } from '@/registry/map/map-dots'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MapPopup } from '@/registry/map/map-popup'
import { MapRoute } from '@/registry/map/map-route'
import { MarkerContent, MarkerLabel } from '@/registry/map/marker-content'
import { MarkerPopup } from '@/registry/map/marker-popup'
import { MarkerTooltip } from '@/registry/map/marker-tooltip'
import { RouteMarker } from '@/registry/map/route-marker'
import { RouteProgress } from '@/registry/map/route-progress'

type LayerKind = 'addLine' | 'addShapes' | 'addPoints'

const CENTER: LngLat = [-38.5, -3.7]

const square = (lng: number, id: string): Feature<Polygon> => ({
  type: 'Feature',
  id,
  properties: { id },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [lng - 0.1, -3.8],
        [lng + 0.1, -3.8],
        [lng + 0.1, -3.6],
        [lng - 0.1, -3.6],
        [lng - 0.1, -3.8],
      ],
    ],
  },
})

const areas: FeatureCollection = {
  type: 'FeatureCollection',
  features: [square(-38.5, 'center'), square(-38.2, 'side')],
}

const engines = subjects.filter(({ missingKey }) => !missingKey).map(({ engine }) => engine)

describe.each(engines.map((engine) => [engine.name, engine] as const))(
  'parts on %s',
  (_, engine) => {
    let host: HTMLElement
    let root: Root
    let map: MapInstance

    const Probe = () => {
      const current = useMap()

      if (current) map = current

      return null
    }

    const render = async (children: ReactNode) => {
      flushSync(() =>
        root.render(
          <Map label="Test" engine={engine} theme="light" center={CENTER} zoom={9}>
            <Probe />
            {children}
          </Map>,
        ),
      )
      await expect
        .poll(() => host.querySelector('[data-slot=map-loading]'), { timeout: 8000 })
        .toBeNull()
    }

    const still = async () => {
      let last = ''

      await expect
        .poll(
          () => {
            const next = JSON.stringify(map.getViewport())
            const same = next === last
            last = next

            return same
          },
          { interval: 250 },
        )
        .toBe(true)
    }

    const centerOf = (element: Element) => {
      const box = element.getBoundingClientRect()

      return [box.x + box.width / 2, box.y + box.height / 2]
    }

    const button = (name: string) => page.getByRole('button', { name, exact: true })

    const spyOnLayers = (kind: LayerKind) => {
      const updates = vi.fn()
      const original = engine.mount

      const spied = vi.spyOn(engine, 'mount').mockImplementation(async (...args) => {
        const result = await original.apply(engine, args)
        const add = result.map[kind] as (...params: unknown[]) => LayerHandle<unknown, unknown>

        Object.assign(result.map, {
          [kind]: (...params: unknown[]) => {
            const handle = add(...params)
            const update = handle.update

            handle.update = (data, style) => {
              updates(data, style, params[2])
              update(data, style)
            }

            return handle
          },
        })

        return result
      })

      return { updates, restore: () => spied.mockRestore() }
    }

    beforeEach(() => {
      document.body.style.margin = '0'
      host = document.createElement('div')
      host.style.cssText = 'width:600px;height:400px'
      document.body.append(host)
      root = createRoot(host)
    })

    afterEach(() => {
      root.unmount()
      host.remove()
      vi.restoreAllMocks()
    })

    test('opens a popup by click, moves focus in, and gives it back on Escape', async () => {
      await render(
        <MapMarker at={CENTER} label="Depot">
          <MarkerPopup>Open until 18:00</MarkerPopup>
        </MapMarker>,
      )

      const marker = button('Depot')
      await expect.element(marker).toHaveAttribute('aria-expanded', 'false')
      await userEvent.click(marker)

      const dialog = page.getByRole('dialog', { name: 'Depot' })
      await expect.element(dialog).toBeVisible()
      await expect.element(marker).toHaveAttribute('aria-expanded', 'true')
      await expect.element(dialog).toHaveFocus()

      await userEvent.keyboard('{Escape}')
      await expect.element(dialog).not.toBeInTheDocument()
      await expect.element(marker).toHaveFocus()
    })

    test.each(['{Enter}', ' '])('opens a popup with the keyboard: "%s"', async (key) => {
      await render(
        <MapMarker at={CENTER} label="Depot">
          <MarkerPopup>Open until 18:00</MarkerPopup>
        </MapMarker>,
      )

      ;(button('Depot').element() as HTMLElement).focus()
      await userEvent.keyboard(key)
      await expect.element(page.getByRole('dialog')).toBeVisible()
    })

    test('keeps one popup open and closes it when the map is clicked', async () => {
      await render(
        <>
          <MapMarker at={[-38.7, -3.9]} label="First">
            <MarkerPopup>One</MarkerPopup>
          </MapMarker>
          <MapMarker at={[-38.3, -3.9]} label="Second">
            <MarkerPopup>Two</MarkerPopup>
          </MapMarker>
        </>,
      )

      await userEvent.click(button('First'))
      await expect.element(page.getByRole('dialog', { name: 'First' })).toBeVisible()
      await still()
      await userEvent.click(button('Second'))
      await expect.element(page.getByRole('dialog', { name: 'Second' })).toBeVisible()
      expect(page.getByRole('dialog').elements()).toHaveLength(1)

      await still()
      await userEvent.click(host, { position: { x: 40, y: 40 } })
      await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    })

    test('pans until a popup near the edge fits', async () => {
      await render(
        <MapMarker at={[-38.5, -3.45]} label="Edge">
          <MarkerPopup>
            <div style={{ height: 120 }}>Tall</div>
          </MarkerPopup>
        </MapMarker>,
      )

      await userEvent.click(button('Edge'))
      await still()

      const card = page.getByRole('dialog').element().getBoundingClientRect()
      const bounds = host.getBoundingClientRect()

      expect(card.top).toBeGreaterThanOrEqual(bounds.top)
      expect(card.bottom).toBeLessThanOrEqual(bounds.bottom)
    })

    test('shows a tooltip on hover and on focus, and hides it on Escape', async () => {
      await render(
        <MapMarker at={CENTER} label="Depot" onClick={() => {}}>
          <MarkerTooltip>Depot, 12 orders</MarkerTooltip>
        </MapMarker>,
      )

      const tooltip = page.getByText('Depot, 12 orders')
      await expect.element(tooltip).not.toBeVisible()

      await userEvent.hover(button('Depot'))
      await expect.element(tooltip).toBeVisible()
      await userEvent.hover(host, { position: { x: 20, y: 380 } })
      await expect.element(tooltip).not.toBeVisible()

      ;(host.querySelector('section') as HTMLElement).focus()
      await userEvent.keyboard('{Tab}')
      await expect.element(button('Depot')).toHaveFocus()
      await expect.element(tooltip).toBeVisible()
      await expect.element(button('Depot')).toHaveAccessibleDescription('Depot, 12 orders')

      await userEvent.keyboard('{Escape}')
      await expect.element(tooltip).not.toBeVisible()
    })

    test('replaces the pin and shows a label without changing the name', async () => {
      await render(
        <MapMarker at={CENTER} label="Depot">
          <MarkerContent data-testid="custom">★</MarkerContent>
          <MarkerLabel>Depot</MarkerLabel>
        </MapMarker>,
      )

      await expect.element(page.getByRole('img', { name: 'Depot' })).toBeVisible()
      await expect.element(page.getByTestId('custom')).toBeVisible()
      expect(host.querySelector('[data-slot=map-marker] .bg-primary')).toBeNull()
    })

    test('moves a marker by dragging, without moving the map or clicking', async () => {
      const onDragEnd = vi.fn()
      await render(<MapMarker at={CENTER} label="Pin" draggable onDragEnd={onDragEnd} />)

      const target = button('Pin').element()
      const [x, y] = centerOf(target)

      const fire = (type: string, clientX: number, clientY: number) =>
        target.dispatchEvent(
          new PointerEvent(type, { clientX, clientY, button: 0, pointerId: 1, bubbles: true }),
        )

      target.setPointerCapture = () => {}
      fire('pointerdown', x, y)
      fire('pointermove', x + 40, y + 30)
      fire('pointermove', x + 80, y + 50)
      fire('pointerup', x + 80, y + 50)
      ;(target as HTMLElement).click()

      await expect.poll(() => onDragEnd.mock.calls.length).toBe(1)

      const [nextX, nextY] = centerOf(target)
      expect(Math.abs(nextX - x - 80)).toBeLessThanOrEqual(2)
      expect(Math.abs(nextY - y - 50)).toBeLessThanOrEqual(2)

      const projected = map.project(onDragEnd.mock.calls[0][0])
      expect(Math.abs(projected[0] - 380)).toBeLessThanOrEqual(2)
      expect(map.getViewport().center[0]).toBeCloseTo(CENTER[0], 3)
      await expect.element(button('Pin')).toHaveAttribute('aria-pressed', 'false')
    })

    test('treats custom content as part of the marker', async () => {
      const onClick = vi.fn()
      await render(
        <MapMarker at={CENTER} label="Depot" onClick={onClick}>
          <MarkerContent data-testid="custom">★</MarkerContent>
          <MarkerLabel>Open now</MarkerLabel>
        </MapMarker>,
      )

      await userEvent.click(page.getByTestId('custom'))
      await userEvent.click(page.getByText('Open now'))
      expect(onClick).toHaveBeenCalledTimes(2)
    })

    test('moves a marker with the arrow keys and announces it', async () => {
      const onDragEnd = vi.fn()
      await render(<MapMarker at={CENTER} label="Pin" draggable onDragEnd={onDragEnd} />)

      ;(button('Pin').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}{ArrowRight}')

      expect(onDragEnd).toHaveBeenCalledTimes(2)
      expect(onDragEnd.mock.lastCall![0][0]).toBeGreaterThan(CENTER[0])
      expect(map.getViewport().center[0]).toBeCloseTo(CENTER[0], 3)
      await expect.element(page.getByText(/^Moved to/)).toBeInTheDocument()
    })

    test('moves a marker with two single clicks', async () => {
      const onDragEnd = vi.fn()
      await render(<MapMarker at={CENTER} label="Pin" draggable onDragEnd={onDragEnd} />)

      await userEvent.click(button('Pin'))
      await expect.element(button('Pin')).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(host, { position: { x: 100, y: 300 } })

      await expect.poll(() => onDragEnd.mock.calls.length).toBe(1)
      const [x, y] = map.project(onDragEnd.mock.calls[0][0])
      expect(Math.abs(x - 100)).toBeLessThanOrEqual(2)
      expect(Math.abs(y - 300)).toBeLessThanOrEqual(2)
      await expect.element(button('Pin')).toHaveAttribute('aria-pressed', 'false')
    })

    test('keeps the arrow of a popup on its place while the map moves', async () => {
      await render(
        <MapPopup at={CENTER} label="Place" arrow>
          <div className="h-16 w-40">Content</div>
        </MapPopup>,
      )

      const card = page.getByRole('dialog', { name: 'Place' })
      await expect.element(card).toBeVisible()

      const region = host.querySelector('[data-slot=map]')!
      const { clientWidth, clientHeight } = region as HTMLElement

      const check = async (x: number, y: number, side: string) => {
        map.setViewport({ center: CENTER })
        map.setViewport({
          center: map.unproject([clientWidth / 2 - x, clientHeight / 2 - y]),
        })

        await expect.poll(() => (card.element() as HTMLElement).dataset.placement).toBe(side)

        await expect
          .poll(() => {
            const arrow = host.querySelector('[data-slot=popup-arrow]')!.getBoundingClientRect()
            const [left] = map.project(CENTER)

            return Math.abs(arrow.x + arrow.width / 2 - region.getBoundingClientRect().x - left)
          })
          .toBeLessThanOrEqual(2)
      }

      await check(0, clientHeight / 2 - 10, 'top')
      await check(0, 20 - clientHeight / 2, 'bottom')
      await check(clientWidth / 2 - 30, clientHeight / 2 - 10, 'top')
    })

    test('opens a popup without a marker and returns focus when closed', async () => {
      const Example = () => {
        const [open, setOpen] = useState(false)

        return (
          <>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="absolute top-2 left-2 z-10"
            >
              Show
            </button>
            {open && (
              <MapPopup at={CENTER} label="Place" autoFocus onClose={() => setOpen(false)}>
                Here
              </MapPopup>
            )}
          </>
        )
      }

      await render(<Example />)
      await userEvent.click(button('Show'))
      await expect.element(page.getByRole('dialog', { name: 'Place' })).toHaveFocus()

      await userEvent.click(button('Close'))
      await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
      await expect.element(button('Show')).toHaveFocus()
    })

    test('draws progress and places a marker on the route', async () => {
      const path: LngLat[] = [
        [-38.9, -3.7],
        [-38.1, -3.7],
      ]
      const { updates, restore } = spyOnLayers('addLine')

      await render(
        <>
          <MapRoute path={path} />
          <RouteProgress path={path} progress={0.25} />
          <RouteMarker path={path} progress={0.25} label="Courier" />
        </>,
      )
      restore()

      const ends = updates.mock.calls.map(([data]) => (data as LngLat[]).at(-1)![0])
      expect(ends.some((lng) => Math.abs(lng + 38.7) < 0.001)).toBe(true)

      const [x] = centerOf(page.getByRole('img', { name: 'Courier' }).element())
      expect(Math.abs(x - map.project([-38.7, -3.7])[0])).toBeLessThanOrEqual(2)
    })

    test('makes an arc wider under the pointer and reports clicks', async () => {
      const onClick = vi.fn()
      const { updates, restore } = spyOnLayers('addLine')
      await render(
        <MapArc
          from={[-38.9, -3.7]}
          to={[-38.1, -3.7]}
          curvature={0}
          width={6}
          onClick={onClick}
        />,
      )
      restore()

      await new Promise((resolve) => setTimeout(resolve, 600))
      await userEvent.hover(host, { position: { x: 300, y: 200 } })
      await expect.poll(() => (updates.mock.lastCall![1] as { width: number }).width).toBe(8)
      await userEvent.click(host, { position: { x: 300, y: 200 } })
      await expect.poll(() => onClick.mock.calls.length).toBe(1)
    })

    test('styles one area, highlights the hovered one and reports it', async () => {
      const onClick = vi.fn()
      const hoverStyle = { fillOpacity: 0.9 }
      const { updates, restore } = spyOnLayers('addShapes')

      await render(
        <MapGeoJSON
          data={areas}
          fill="rgb(1, 2, 3)"
          styleFeature={({ id }) => (id === 'side' ? { fill: '--destructive' } : undefined)}
          hoverStyle={hoverStyle}
          onClick={onClick}
        />,
      )
      restore()

      const styleOf = (index: number) => updates.mock.lastCall![1](areas.features[index])

      expect(styleOf(0).fill).toBe('rgb(1, 2, 3)')
      expect(styleOf(1).fill).toMatch(/^rgb\(/)
      expect(styleOf(1).fill).not.toBe('rgb(1, 2, 3)')

      await new Promise((resolve) => setTimeout(resolve, 600))
      await userEvent.hover(host, { position: { x: 300, y: 200 } })
      await expect.poll(() => styleOf(0).fillOpacity).toBe(0.9)
      expect(styleOf(1).fillOpacity).toBe(0.2)

      await userEvent.click(host, { position: { x: 300, y: 200 } })
      await expect.poll(() => onClick.mock.calls.length).toBe(1)
      expect(onClick.mock.calls[0][0]).toBe(areas.features[0])
    })

    test('fills areas with dots', async () => {
      const { updates, restore } = spyOnLayers('addPoints')
      await render(<MapDots data={areas} spacing={0.02} />)
      restore()

      const [data] = updates.mock.lastCall as [FeatureCollection]
      expect(data.features.length).toBeGreaterThan(150)
      expect(data.features[0].properties).toEqual({ id: 'center' })
    })

    test('groups points and zooms in until they split', async () => {
      const items = Array.from({ length: 300 }, (_unused, index) => ({
        at: [
          CENTER[0] + ((index % 20) - 10) * 0.002,
          CENTER[1] + (Math.floor(index / 20) - 7) * 0.002,
        ] as LngLat,
      }))

      await render(<MapCluster items={items} />)

      const group = button('Group of 300. Zoom in')
      await expect.element(group).toBeVisible()
      await userEvent.click(group)
      await expect.element(group).not.toBeInTheDocument()
      await still()

      expect(map.getViewport().zoom).toBeGreaterThan(9.5)
      expect(page.getByRole('button', { name: /^Group of/ }).elements().length).toBeGreaterThan(1)
      expect(document.activeElement).toBe(host.querySelector('section'))
    })

    test.each(['light', 'dark'])(
      'has no axe violations with everything open in %s',
      async (theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark')

        await render(
          <>
            <MapControls />
            <MapMarker at={CENTER} label="Depot">
              <MarkerContent>★</MarkerContent>
              <MarkerLabel>Depot</MarkerLabel>
              <MarkerTooltip>12 orders</MarkerTooltip>
              <MarkerPopup>Open until 18:00</MarkerPopup>
            </MapMarker>
            <MapMarker at={[-38.3, -3.9]} label="Pin" draggable />
            <MapCluster items={[{ at: [-38.8, -3.9] }, { at: [-38.801, -3.9] }]} />
            <MapList label="Stores" items={[{ id: 'a', at: CENTER, label: 'Aldeota' }]} />
          </>,
        )

        await userEvent.click(button('Depot'))
        await expect.element(page.getByRole('dialog')).toBeVisible()
        const open = await axe.run(host)
        await userEvent.keyboard('{Escape}')
        await userEvent.click(button('Stores (1)'))
        const listed = await axe.run(host)
        document.documentElement.classList.remove('dark')

        expect(
          [...open.violations, ...listed.violations].map(({ id, nodes }) => [
            id,
            nodes.map(({ html }) => html),
          ]),
        ).toEqual([])
      },
    )

    test('lists the same items and centers the map on the selected one', async () => {
      const onSelect = vi.fn()
      const items = [
        { id: 'a', at: CENTER, label: 'Aldeota' },
        { id: 'b', at: [-38.2, -3.9] as LngLat, label: 'Beberibe', description: '40 km' },
      ]

      await render(
        <MapList label="Stores" items={items} selectedId="a" onSelect={onSelect} zoom={11} />,
      )

      await userEvent.click(button('Stores (2)'))
      await expect.element(page.getByRole('list', { name: 'Stores' })).toBeVisible()
      await expect.element(button('Aldeota')).toHaveAttribute('aria-current', 'true')

      await userEvent.click(page.getByRole('button', { name: /Beberibe/ }))
      await still()

      expect(onSelect).toHaveBeenCalledWith(items[1])
      expect(map.getViewport().center[0]).toBeCloseTo(-38.2, 2)
      expect(map.getViewport().zoom).toBeCloseTo(11, 2)
    })
  },
)
