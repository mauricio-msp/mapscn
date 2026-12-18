import { StrictMode, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { subjects } from '../contract/engines'

import { useMap, useNativeMap } from '@/registry/map/context'
import type { MapEngine, MapInstance, MountOptions, Viewport } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapMarker } from '@/registry/map/map-marker'
import { MapRoute } from '@/registry/map/map-route'

const settle = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function spyOn(engine: MapEngine, change: (map: MapInstance) => void = () => {}) {
  const mounts: MountOptions[] = []
  const maps: MapInstance[] = []

  const spied: MapEngine = {
    name: engine.name,
    async mount(el, options) {
      mounts.push(options)

      const result = await engine.mount(el, options)
      const destroy = result.map.destroy

      result.map.destroy = vi.fn(destroy)
      change(result.map)
      maps.push(result.map)

      return result
    },
  }

  return { engine: spied, mounts, maps }
}

const engines = subjects.filter(({ missingKey }) => !missingKey).map(({ engine }) => engine)

describe.each(engines.map((engine) => [engine.name, engine] as const))('Map on %s', (_, base) => {
  let host: HTMLElement
  let root: Root

  const render = (node: ReactNode) => flushSync(() => root.render(node))
  const surface = () => host.querySelector('[data-slot=map-surface]')!
  const ready = () =>
    expect.poll(() => host.querySelector('[data-slot=map-loading]'), { timeout: 8000 }).toBeNull()

  beforeEach(() => {
    host = document.createElement('div')
    host.style.cssText = 'width:600px;height:400px'
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(() => {
    root.unmount()
    host.remove()
  })

  test('keeps a single map under StrictMode', async () => {
    const { engine, maps } = spyOn(base)
    render(
      <StrictMode>
        <Map label="Test" engine={engine} theme="light" />
      </StrictMode>,
    )
    await ready()
    await settle(300)

    expect(surface().children).toHaveLength(1)
    expect(maps.filter((map) => !vi.mocked(map.destroy).mock.calls.length)).toHaveLength(1)
  })

  test('destroys a map that resolves after unmount', async () => {
    const { engine, maps, mounts } = spyOn(base)
    render(<Map label="Test" engine={engine} theme="light" />)
    await expect.poll(() => mounts.length).toBe(1)
    root.unmount()

    await expect.poll(() => maps.length, { timeout: 8000 }).toBe(1)
    await settle(50)
    expect(maps[0].destroy).toHaveBeenCalledTimes(1)
  })

  test('remounts with the same viewport when the engine cannot change theme', async () => {
    const { engine, mounts } = spyOn(base, (map) => delete map.setTheme)
    const view = (theme: 'light' | 'dark') => (
      <Map label="Test" engine={engine} theme={theme} center={[10, 20]} zoom={5}>
        <MapMarker at={[10, 20]} label="Here" />
      </Map>
    )

    render(view('light'))
    await ready()
    render(view('dark'))
    await ready()
    await settle(100)

    expect(mounts.map(({ theme }) => theme)).toEqual(['light', 'dark'])
    expect(mounts[1].center[0]).toBeCloseTo(10, 4)
    expect(mounts[1].zoom).toBeCloseTo(5, 4)
    expect(surface().children).toHaveLength(1)
    expect(host.querySelectorAll('[data-slot=map-marker]')).toHaveLength(1)
  })

  test('changes theme in place when the engine can', async (context) => {
    const { engine, maps, mounts } = spyOn(base)
    render(<Map label="Test" engine={engine} theme="light" />)
    await ready()

    if (!maps[0].setTheme) return context.skip('The engine has no setTheme')

    render(<Map label="Test" engine={engine} theme="dark" />)
    await settle(300)

    expect(mounts).toHaveLength(1)
  })

  test('updates route data without recreating the layer', async () => {
    const added = vi.fn()
    const { engine } = spyOn(base, (map) => {
      const addLine = map.addLine
      map.addLine = (...args) => {
        added()

        return addLine(...args)
      }
    })
    const view = (end: number) => (
      <Map label="Test" engine={engine} theme="light">
        <MapRoute
          path={[
            [0, 0],
            [end, 0],
          ]}
        />
      </Map>
    )

    render(view(10))
    await ready()
    render(view(20))
    render(view(30))

    expect(added).toHaveBeenCalledTimes(1)
  })

  test('does not render React while moving, and batches controlled updates', async () => {
    const renders = vi.fn()
    const onViewportChange = vi.fn<(viewport: Viewport) => void>()
    let map: MapInstance | null = null

    const Probe = () => {
      map = useMap()
      renders()

      return null
    }

    render(
      <Map label="Test" engine={base} theme="light" onViewportChange={onViewportChange}>
        <Probe />
      </Map>,
    )
    await ready()
    renders.mockClear()

    for (let step = 1; step <= 10; step++) map!.setViewport({ center: [step, 0] })

    await expect.poll(() => onViewportChange.mock.calls.length).toBe(1)
    await settle(100)
    expect(renders).not.toHaveBeenCalled()
    expect(onViewportChange).toHaveBeenCalledTimes(1)
    expect(onViewportChange.mock.calls[0][0].center[0]).toBeCloseTo(10, 4)
  })

  test('keeps its place when React applies a reported viewport after the gesture', async () => {
    let map: MapInstance | null = null
    let moved = false

    const Probe = () => {
      map = useMap()

      return null
    }

    const Controlled = () => {
      const [viewport, setViewport] = useState<Viewport>({ center: [0, 0], zoom: 4 })

      const follow = (next: Viewport) => {
        setViewport(next)

        if (moved) return

        moved = true
        queueMicrotask(() => map!.setViewport({ center: [20, 0] }))
      }

      return (
        <Map label="Test" engine={base} theme="light" viewport={viewport} onViewportChange={follow}>
          <Probe />
        </Map>
      )
    }

    render(<Controlled />)
    await ready()

    map!.setViewport({ center: [10, 0] })
    await expect.poll(() => moved).toBe(true)
    await settle(300)
    expect(map!.getViewport().center[0]).toBeCloseTo(20, 2)
  })

  test('gives the native map only to the active engine', async () => {
    const other: MapEngine<string> = { name: 'other', mount: vi.fn() }
    let own: unknown
    let foreign: unknown

    const Probe = () => {
      own = useNativeMap(base)
      foreign = useNativeMap(other)

      return null
    }

    render(
      <Map label="Test" engine={base} theme="light">
        <Probe />
      </Map>,
    )
    await ready()

    expect(own).toBeTruthy()
    expect(foreign).toBeNull()
  })
})
