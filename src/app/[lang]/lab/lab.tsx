'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useState, type ComponentProps } from 'react'

import { engineIds, toEngineId } from '@/lib/engine-info'
import { engines } from '@/lib/engines'
import type { LngLat, Viewport } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapMarker } from '@/registry/map/map-marker'
import { MapRoute } from '@/registry/map/map-route'

interface Stop {
  name: string
  at: LngLat
}

const START: Viewport = { center: [-38.37, -3.93], zoom: 9 }

const STOPS: Stop[] = [
  { name: 'Fortaleza', at: [-38.52, -3.73] },
  { name: 'Aquiraz', at: [-38.39, -3.9] },
  { name: 'Cascavel', at: [-38.24, -4.13] },
]

const EXTRA: Stop = { name: 'Eusébio', at: [-38.45, -3.89] }

const PATH: LngLat[] = [
  [-38.52, -3.73],
  [-38.48, -3.81],
  [-38.39, -3.9],
  [-38.33, -4.0],
  [-38.24, -4.13],
]

export function Lab() {
  const router = useRouter()
  const engineId = toEngineId(useSearchParams().get('engine'))
  const { label, engine, missingKey } = engines[engineId]

  const [viewport, setViewport] = useState(START)
  const [stops, setStops] = useState(STOPS)
  const [blank, setBlank] = useState(false)
  const [dashed, setDashed] = useState(false)
  const [message, setMessage] = useState('')

  const selectEngine = (next: string) => {
    const params = new URLSearchParams(window.location.search)
    params.set('engine', next)
    router.replace(`?${params}`, { scroll: false })
  }

  const toggleTheme = useCallback(() => document.documentElement.classList.toggle('dark'), [])

  const toggleStop = () =>
    setStops(stops.includes(EXTRA) ? STOPS : [STOPS[0], EXTRA, ...STOPS.slice(1)])

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm">
          Engine
          <select
            value={engineId}
            onChange={(event) => selectEngine(event.target.value)}
            className="h-9 rounded-md border border-input bg-background px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            {engineIds.map((id) => (
              <option key={id} value={id}>
                {engines[id].label}
                {engines[id].missingKey && ' (needs a key)'}
              </option>
            ))}
          </select>
        </label>

        <LabButton onClick={toggleTheme}>Toggle theme</LabButton>

        <LabButton aria-pressed={blank} onClick={() => setBlank(!blank)}>
          Blank basemap
        </LabButton>

        <LabButton aria-pressed={dashed} onClick={() => setDashed(!dashed)}>
          Dashed route
        </LabButton>

        <LabButton aria-pressed={stops.includes(EXTRA)} onClick={toggleStop}>
          Middle stop
        </LabButton>

        <LabButton onClick={() => setViewport(START)}>Reset view</LabButton>
      </div>

      {missingKey ? (
        <div className="grid h-[60vh] place-content-center rounded-lg border bg-muted p-4 text-center">
          <p>
            {label} needs a key. Set <code>{missingKey}</code> in <code>.env.local</code> and
            restart.
          </p>
        </div>
      ) : (
        <Map
          label="Delivery route"
          engine={engine}
          viewport={viewport}
          onViewportChange={setViewport}
          blank={blank}
          className="h-[60vh] rounded-lg border"
        >
          <MapRoute path={PATH} dash={dashed ? [12, 12] : undefined} />

          {stops.map(({ name, at }) => (
            <MapMarker
              key={name}
              at={at}
              label={name}
              onClick={() => setMessage(`${name} selected`)}
            />
          ))}

          <MapControls locate fullscreen />
        </Map>
      )}

      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <output data-testid="viewport" aria-live="off" className="font-mono">
          {viewport.center.map((value) => value.toFixed(4)).join(', ')} z{viewport.zoom.toFixed(2)}
        </output>

        <output>{message}</output>
      </div>

      <div className="h-[80vh]" />
    </>
  )
}

function LabButton(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
    />
  )
}
