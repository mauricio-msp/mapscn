'use client'

import type { FeatureCollection } from 'geojson'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { members } from '@/registry/blocks/community-globe/data'
import { useMinute } from '@/registry/blocks/community-globe/use-minute'
import world from '@/registry/data/countries.json'
import sphere from '@/registry/data/sphere.json'
import { Map } from '@/registry/map/map'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MapSpin } from '@/registry/map/map-spin'
import { MarkerContent } from '@/registry/map/marker-content'

const timeIn = (timeZone: string, now: number) =>
  new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(now)

export function CommunityGlobe() {
  const now = useMinute()
  const [selectedId, setSelectedId] = useState<string>()
  const [panel, setPanel] = useState<HTMLElement | null>(null)

  const items = members.map((member) => ({
    ...member,
    description: `${member.city}${now ? `, ${timeIn(member.timeZone, now)}` : ''}`,
  }))

  return (
    <div className="flex h-full flex-col bg-background text-foreground md:flex-row">
      <Map
        label="Where the members live"
        center={[-20, 12]}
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

        <MapGeoJSON
          data={world as FeatureCollection}
          fill="--chart-2"
          fillOpacity={0.45}
          stroke="--background"
          strokeWidth={0.8}
        />

        {items.map(({ id, label, initials, at }) => (
          <MapMarker
            key={id}
            at={at}
            label={`${label}, ${initials}`}
            onClick={() => setSelectedId(id)}
          >
            <MarkerContent
              data-selected={id === selectedId}
              className="grid size-9 place-items-center rounded-full border-2 border-background bg-primary text-xs font-semibold text-primary-foreground shadow-md data-[selected=true]:size-12 data-[selected=true]:text-sm"
            >
              {initials}
            </MarkerContent>
          </MapMarker>
        ))}

        <MapSpin paused={selectedId !== undefined} />

        <MapList
          label="Members"
          items={items}
          selectedId={selectedId}
          onSelect={({ id }) => setSelectedId(id)}
          target={panel}
        />
      </Map>

      <aside className="flex h-64 shrink-0 flex-col border-t md:h-full md:w-72 md:border-t-0 md:border-l">
        <header className="border-b p-4">
          <h1 className="text-lg font-semibold">Our community</h1>
          <p className="text-sm text-muted-foreground">{members.length} members and their time</p>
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
