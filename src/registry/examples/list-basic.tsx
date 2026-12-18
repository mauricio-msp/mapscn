'use client'

import { useState } from 'react'

import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'

const PARKS: { id: string; label: string; description: string; at: LngLat }[] = [
  { id: '1', label: 'Lençóis Maranhenses', description: 'Dunes and lagoons', at: [-43.1, -2.53] },
  { id: '2', label: 'Serra da Capivara', description: 'Rock paintings', at: [-42.55, -8.83] },
  { id: '3', label: 'Chapada Diamantina', description: 'Caves and waterfalls', at: [-41.4, -12.6] },
  { id: '4', label: 'Chapada dos Veadeiros', description: 'Canyons', at: [-47.6, -14.1] },
  { id: '5', label: 'Itatiaia', description: 'Mountains', at: [-44.61, -22.43] },
  { id: '6', label: 'Iguaçu', description: 'Waterfalls on the border', at: [-54.44, -25.69] },
]

export default function ListBasic() {
  const [selectedId, setSelectedId] = useState('3')
  const [panel, setPanel] = useState<HTMLElement | null>(null)

  return (
    <div className="flex h-full flex-col-reverse bg-background sm:flex-row">
      <div className="flex h-44 shrink-0 flex-col border-t sm:h-full sm:w-60 sm:border-t-0 sm:border-r">
        <p className="border-b px-3 py-2.5 text-sm font-semibold">National parks</p>

        <div ref={setPanel} className="min-h-0 flex-1 overflow-y-auto" />
      </div>

      <Map
        label="National parks in Brazil"
        center={[-46, -14]}
        zoom={3}
        className="min-h-0 min-w-0 flex-1"
      >
        {PARKS.map(({ id, label, at }) => (
          <MapMarker key={id} at={at} label={`${id}, ${label}`} onClick={() => setSelectedId(id)}>
            <MarkerContent
              data-selected={id === selectedId}
              className="grid size-7 place-items-center rounded-full border-2 border-primary bg-background text-xs font-semibold text-foreground shadow-md transition-transform data-[selected=true]:scale-125 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground motion-reduce:transition-none"
            >
              {id}
            </MarkerContent>
          </MapMarker>
        ))}

        <MapList
          label="National parks"
          items={PARKS}
          selectedId={selectedId}
          onSelect={({ id }) => setSelectedId(id)}
          zoom={5}
          target={panel}
        />
      </Map>
    </div>
  )
}
