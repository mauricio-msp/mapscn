'use client'

import { Warehouse } from 'lucide-react'
import { useState } from 'react'

import { hubOf, hubs, lanes } from '@/registry/blocks/logistics-network/data'
import { Map } from '@/registry/map/map'
import { MapArc } from '@/registry/map/map-arc'
import { MapControls } from '@/registry/map/map-controls'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent, MarkerLabel } from '@/registry/map/marker-content'

const DELAYED: [number, number] = [8, 7]
const DELAYED_COLOR = '#f97316'
const ON_TIME_COLOR = '#0ea5e9'

const items = hubs.map((hub) => ({ ...hub, description: `${hub.load}% full` }))

export function LogisticsNetwork() {
  const [selectedId, setSelectedId] = useState('lyon')
  const [panel, setPanel] = useState<HTMLElement | null>(null)

  const hub = hubOf(selectedId)
  const connected = lanes.filter(({ from, to }) => from === selectedId || to === selectedId)

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-background text-foreground md:flex-row md:overflow-hidden">
      <div className="flex min-h-80 min-w-0 flex-1 flex-col">
        <Map label="Logistics network" center={[8, 47.5]} zoom={3.6} className="flex-1">
          {lanes.map((lane) => {
            const active = connected.includes(lane)

            return (
              <MapArc
                key={lane.id}
                from={hubOf(lane.from).at}
                to={hubOf(lane.to).at}
                color={lane.delayed ? DELAYED_COLOR : ON_TIME_COLOR}
                width={active ? 4 : 2.5}
                opacity={active ? 1 : 0.5}
                dash={lane.delayed ? DELAYED : undefined}
                front={active}
              />
            )
          })}

          {hubs.map(({ id, label, at }) => (
            <MapMarker key={id} at={at} label={label} onClick={() => setSelectedId(id)}>
              <MarkerContent
                data-selected={id === selectedId}
                className="grid size-8 place-items-center rounded-md border-2 border-primary bg-background text-primary shadow-md data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground"
              >
                <Warehouse aria-hidden className="size-4" />
              </MarkerContent>
              <MarkerLabel>{label}</MarkerLabel>
            </MapMarker>
          ))}

          <MapList
            label="Hubs"
            items={items}
            selectedId={selectedId}
            onSelect={({ id }) => setSelectedId(id)}
            target={panel}
          />

          <MapControls compass={false} />
        </Map>

        <p className="border-t p-3 text-sm">A dashed orange line is a lane with delays.</p>
      </div>

      <aside className="shrink-0 border-t md:w-80 md:overflow-y-auto md:border-t-0 md:border-l">
        <h1 className="px-4 pt-4 text-lg font-semibold">Hubs</h1>
        <div ref={setPanel} className="p-2" />

        <section aria-label={`Lanes of ${hub.label}`} className="border-t p-4">
          <h2 className="font-semibold">Lanes of {hub.label}</h2>

          <ul className="mt-2 divide-y text-sm">
            {connected.map(({ id, from, to, trucks, delayed }) => (
              <li key={id} className="flex justify-between gap-3 py-2">
                <span>{hubOf(from === selectedId ? to : from).label}</span>

                <span>
                  {trucks} trucks, {delayed ? 'delayed' : 'on time'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  )
}
