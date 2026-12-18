'use client'

import type { FeatureCollection } from 'geojson'
import { useDeferredValue, useId, useMemo, useState } from 'react'

import { Slider } from '@/components/ui/slider'
import { strongest } from '@/registry/blocks/heatmap/data'
import { HeatLayer } from '@/registry/blocks/heatmap/heat-layer'
import world from '@/registry/data/countries.json'
import earthquakes from '@/registry/data/earthquakes.json'
import sphere from '@/registry/data/sphere.json'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapList } from '@/registry/map/map-list'
import { MapSpin } from '@/registry/map/map-spin'

const COLORS = ['--chart-5', '--chart-1', '--chart-3']
const number = new Intl.NumberFormat('en')

export function Heatmap() {
  const labelId = useId()
  const [minimum, setMinimum] = useState(4.7)
  const [selectedId, setSelectedId] = useState<string>()
  const shown = useDeferredValue(minimum)

  const data = useMemo<FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features: earthquakes
        .filter(([, , magnitude]) => magnitude >= shown)
        .map(([lng, lat, magnitude]) => ({
          type: 'Feature',
          properties: { weight: Math.min(1, (magnitude - 4.4) / 5) },
          geometry: { type: 'Point', coordinates: [lng, lat] },
        })),
    }),
    [shown],
  )

  return (
    <div className="flex h-full flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-b p-4">
        <div>
          <h1 className="text-lg font-semibold">Earthquakes in 2025</h1>
          <p className="text-sm tabular-nums">{number.format(data.features.length)} shown</p>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span id={labelId}>Minimum magnitude</span>

          <Slider
            aria-labelledby={labelId}
            min={4.7}
            max={7}
            step={0.1}
            value={[minimum]}
            onValueChange={(value) => setMinimum(Array.isArray(value) ? value[0] : value)}
            className="w-32!"
          />

          <span className="w-8 tabular-nums">{minimum.toFixed(1)}</span>
        </div>
      </header>

      <Map
        label="Density of earthquakes"
        center={[145, 10]}
        zoom={1.6}
        blank
        projection="globe"
        className="min-h-0 flex-1"
      >
        <MapGeoJSON
          data={sphere as FeatureCollection}
          fill="--background"
          fillOpacity={1}
          strokeWidth={0}
        />

        <MapGeoJSON
          data={world as FeatureCollection}
          fill="--foreground"
          fillOpacity={0.12}
          stroke="--muted-foreground"
          strokeWidth={0.5}
        />

        <HeatLayer data={data} colors={COLORS} />

        <MapSpin speed={3} paused={selectedId !== undefined} />
        <MapControls />

        <MapList
          label="Strongest"
          items={strongest}
          selectedId={selectedId}
          onSelect={({ id }) => setSelectedId(id)}
        />
      </Map>

      <p className="border-t p-3 text-sm text-muted-foreground">
        Data from the United States Geological Survey.
      </p>
    </div>
  )
}
