'use client'

import type { FeatureCollection } from 'geojson'
import { Pause, Play } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { useVisitors } from '@/registry/blocks/realtime-visitors/use-visitors'
import world from '@/registry/data/countries.json'
import sphere from '@/registry/data/sphere.json'
import { Map } from '@/registry/map/map'
import { MapDots } from '@/registry/map/map-dots'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MapSpin } from '@/registry/map/map-spin'
import { MarkerContent } from '@/registry/map/marker-content'

export function RealtimeVisitors() {
  const [live, setLive] = useState(true)
  const [selectedId, setSelectedId] = useState<string>()
  const [panel, setPanel] = useState<HTMLElement | null>(null)

  const cities = useVisitors(live)
  const total = cities.reduce((sum, { visitors }) => sum + visitors, 0)

  const ranking = cities
    .toSorted((a, b) => b.visitors - a.visitors)
    .map((city) => ({ ...city, description: `${city.visitors} visitors` }))

  return (
    <div className="flex h-full flex-col bg-background text-foreground md:flex-row">
      <Map
        label="Visitors right now"
        center={[-20, 18]}
        zoom={1.7}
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

        <MapDots data={world as FeatureCollection} spacing={2.2} radius={1.6} grid="sphere" />

        {cities.map(({ id, label, at, visitors }) => (
          <MapMarker key={id} at={at} label={`${label}, ${visitors} visitors`}>
            <MarkerContent className="grid min-w-8 place-items-center rounded-full border-2 border-background bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground tabular-nums shadow-md">
              {visitors}
            </MarkerContent>
          </MapMarker>
        ))}

        <MapSpin paused={selectedId !== undefined} />
        <MapList
          label="Cities"
          items={ranking}
          selectedId={selectedId}
          onSelect={({ id }) => setSelectedId(id)}
          target={panel}
        />
      </Map>

      <aside className="flex h-64 shrink-0 flex-col border-t md:h-full md:w-72 md:border-t-0 md:border-l">
        <header className="flex items-start justify-between gap-3 border-b p-4 md:flex-col">
          <div>
            <h1 className="text-sm text-muted-foreground">Visitors right now</h1>
            <p className="text-4xl font-semibold tabular-nums">{total}</p>
          </div>

          <Button variant="outline" onClick={() => setLive(!live)}>
            {live ? (
              <>
                <Pause aria-hidden />
                Pause updates
              </>
            ) : (
              <>
                <Play aria-hidden />
                Resume updates
              </>
            )}
          </Button>
        </header>

        <div ref={setPanel} className="min-h-0 flex-1 overflow-y-auto" />

        {selectedId && (
          <Button variant="outline" onClick={() => setSelectedId(undefined)} className="m-2">
            Clear selection
          </Button>
        )}
      </aside>
    </div>
  )
}
