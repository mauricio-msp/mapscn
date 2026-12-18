'use client'

import { Truck } from 'lucide-react'
import { useState } from 'react'

import routes from '@/registry/data/routes.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapRoute } from '@/registry/map/map-route'
import { MarkerContent } from '@/registry/map/marker-content'
import { RouteMarker } from '@/registry/map/route-marker'
import { RouteProgress } from '@/registry/map/route-progress'

const path = routes[0].path as LngLat[]

export default function RouteProgressExample() {
  const [progress, setProgress] = useState(0.4)

  return (
    <div className="flex h-full flex-col">
      <Map
        label="Delivery to Cascavel"
        center={[-38.38, -3.93]}
        zoom={8.6}
        className="min-h-0 flex-1"
      >
        <MapRoute path={path} color="--primary-foreground" width={9} />
        <MapRoute path={path} color="--primary" opacity={0.3} width={5} />
        <RouteProgress path={path} progress={progress} color="--primary" width={5} />

        <RouteMarker path={path} progress={progress} label="Truck">
          <MarkerContent className="grid size-9 place-items-center rounded-full border-2 border-primary-foreground bg-primary text-primary-foreground shadow-md">
            <Truck aria-hidden className="size-4" />
          </MarkerContent>
        </RouteMarker>
      </Map>

      <label className="flex items-center gap-3 border-t p-3 text-sm">
        Progress
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={progress}
          onChange={(event) => setProgress(event.target.valueAsNumber)}
          className="h-6 flex-1 accent-primary"
        />
        <span className="w-12 text-right tabular-nums">{Math.round(progress * 100)}%</span>
      </label>
    </div>
  )
}
