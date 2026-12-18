'use client'

import { useState } from 'react'

import data from '@/registry/data/routes.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapRoute } from '@/registry/map/map-route'

const ROUTES = data.map(({ path, meters, seconds }, index) => ({
  name: ['Fastest', 'Alternative'][index],
  color: ['#3b82f6', '#f97316'][index],
  path: path as LngLat[],
  detail: `${Math.round(meters / 1000)} km, ${Math.round(seconds / 60)} min`,
}))

export default function RouteOptions() {
  const [selected, setSelected] = useState(0)

  return (
    <div className="flex h-full flex-col">
      <Map
        label="Routes to Cascavel"
        center={[-38.38, -3.93]}
        zoom={8.6}
        className="min-h-0 flex-1"
      >
        {ROUTES.map(({ name, path, color }, index) => (
          <MapRoute
            key={name}
            path={path}
            color={color}
            width={index === selected ? 6 : 4}
            opacity={index === selected ? 1 : 0.5}
            front={index === selected}
            onClick={() => setSelected(index)}
          />
        ))}
      </Map>

      <fieldset className="grid grid-cols-2 gap-2 border-t p-3 text-sm">
        <legend className="sr-only">Route</legend>

        {ROUTES.map(({ name, detail }, index) => (
          <label
            key={name}
            className="rounded-md border border-input p-2 has-checked:border-primary has-checked:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name="route"
              checked={index === selected}
              onChange={() => setSelected(index)}
              className="mr-2 accent-primary"
            />
            <span className="font-medium">{name}</span>
            <span className="block text-muted-foreground">{detail}</span>
          </label>
        ))}
      </fieldset>
    </div>
  )
}
