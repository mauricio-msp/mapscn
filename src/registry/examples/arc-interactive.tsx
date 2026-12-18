'use client'

import { useState } from 'react'

import type { LngLat } from '@/registry/map/engine'
import { arcPath, pointAlong } from '@/registry/map/geo'
import { Map } from '@/registry/map/map'
import { MapArc } from '@/registry/map/map-arc'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent, MarkerLabel } from '@/registry/map/marker-content'

const LIMIT = 160

const REGIONS: { name: string; at: LngLat }[] = [
  { name: 'Virginia', at: [-77.49, 39.04] },
  { name: 'São Paulo', at: [-46.63, -23.55] },
  { name: 'Frankfurt', at: [8.68, 50.11] },
  { name: 'Cape Town', at: [18.42, -33.92] },
  { name: 'Mumbai', at: [72.88, 19.08] },
]

const LATENCY: [from: string, to: string, ms: number][] = [
  ['Virginia', 'São Paulo', 115],
  ['Virginia', 'Frankfurt', 89],
  ['Virginia', 'Cape Town', 224],
  ['Virginia', 'Mumbai', 187],
  ['São Paulo', 'Frankfurt', 203],
  ['São Paulo', 'Cape Town', 330],
  ['São Paulo', 'Mumbai', 298],
  ['Frankfurt', 'Cape Town', 154],
  ['Frankfurt', 'Mumbai', 121],
  ['Cape Town', 'Mumbai', 265],
]

const placeOf = (name: string) => REGIONS.find((region) => region.name === name)!.at

const links = LATENCY.map(([from, to, ms]) => {
  const start = placeOf(from)
  const end = placeOf(to)

  return {
    id: `${from} to ${to}`,
    ends: [from, to],
    start,
    end,
    ms,
    middle: pointAlong(arcPath(start, end), 0.68),
  }
})

export default function ArcInteractive() {
  const [origin, setOrigin] = useState('Virginia')
  const [hoveredId, setHoveredId] = useState<string>()

  const active = links.filter(({ ends }) => ends.includes(origin))

  const choose = (name: string) => {
    setOrigin(name)
    setHoveredId(undefined)
  }

  return (
    <div className="flex h-full flex-col">
      <Map label="Latency between regions" center={[0, 12]} zoom={0.8} className="min-h-0 flex-1">
        {active.map(({ id, ends, start, end, ms }) => (
          <MapArc
            key={id}
            from={start}
            to={end}
            color={ms > LIMIT ? '#f97316' : '#0ea5e9'}
            width={3}
            opacity={!hoveredId || hoveredId === id ? 1 : 0.3}
            front={hoveredId === id}
            onHover={(at) => setHoveredId(at ? id : undefined)}
            onClick={() => choose(ends.find((name) => name !== origin)!)}
          />
        ))}

        {REGIONS.map(({ name, at }) => (
          <MapMarker key={name} at={at} label={name} onClick={() => choose(name)}>
            <MarkerContent
              data-origin={name === origin}
              className="size-3 rounded-full border-2 border-background bg-foreground shadow-md data-[origin=true]:size-5 data-[origin=true]:border-4 data-[origin=true]:bg-primary"
            />
            <MarkerLabel>{name}</MarkerLabel>
          </MapMarker>
        ))}

        {active.map(({ id, middle, ms }) => (
          <MapMarker key={id} at={middle} label={`${id}, ${ms} ms`}>
            <MarkerContent
              data-slow={ms > LIMIT}
              className="rounded-full border-2 border-sky-500 bg-background px-2 py-0.5 text-xs font-semibold whitespace-nowrap tabular-nums shadow-sm data-[slow=true]:border-orange-500"
            >
              {ms} ms
            </MarkerContent>
          </MapMarker>
        ))}
      </Map>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t p-3 text-sm">
        <fieldset className="flex flex-wrap gap-1.5">
          <legend className="sr-only">Measure from</legend>

          {REGIONS.map(({ name }) => (
            <label
              key={name}
              className="cursor-pointer rounded-full border border-input px-3 py-1 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring"
            >
              <input
                type="radio"
                name="origin"
                checked={name === origin}
                onChange={() => choose(name)}
                className="sr-only"
              />
              {name}
            </label>
          ))}
        </fieldset>

        <ul className="flex gap-4 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <span className="h-1 w-4 rounded-full bg-sky-500" />
            Up to {LIMIT} ms
          </li>

          <li className="flex items-center gap-1.5">
            <span className="h-1 w-4 rounded-full bg-orange-500" />
            Slower
          </li>
        </ul>
      </div>
    </div>
  )
}
