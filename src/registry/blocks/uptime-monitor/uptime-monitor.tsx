'use client'

import { useState } from 'react'

import { regions, STATUS_TEXT } from '@/registry/blocks/uptime-monitor/data'
import { StatusIcon } from '@/registry/blocks/uptime-monitor/status-icon'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'

const hours = (count: number) => `${count} ${count === 1 ? 'hour' : 'hours'}`

const items = regions.map((region) => ({
  ...region,
  description: `${STATUS_TEXT[region.status]}, ${region.latency ? `${region.latency} ms` : 'no answer'}`,
}))

export function UptimeMonitor() {
  const [selectedId, setSelectedId] = useState('sin')
  const [panel, setPanel] = useState<HTMLElement | null>(null)

  const region = regions.find(({ id }) => id === selectedId)!
  const working = regions.filter(({ status }) => status === 'up').length
  const trouble = region.history.filter((status) => status !== 'up').length

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-background text-foreground md:flex-row md:overflow-hidden">
      <div className="flex shrink-0 grow flex-col md:min-w-0 md:flex-1">
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 border-b p-4">
          <h1 className="text-lg font-semibold">Network status</h1>

          <p className="text-sm">
            {working} of {regions.length} regions working
          </p>
        </header>

        <Map label="Network status" center={[40, 15]} zoom={0.9} className="min-h-64 flex-1">
          {regions.map(({ id, label, at, status }) => (
            <MapMarker
              key={id}
              at={at}
              label={`${label}, ${STATUS_TEXT[status]}`}
              onClick={() => setSelectedId(id)}
            >
              <MarkerContent
                data-selected={id === selectedId}
                className="rounded-full border-2 border-border bg-background p-1 shadow-md data-[selected=true]:border-primary"
              >
                <StatusIcon status={status} />
              </MarkerContent>
            </MapMarker>
          ))}

          <MapList
            label="Regions"
            items={items}
            selectedId={selectedId}
            onSelect={({ id }) => setSelectedId(id)}
            target={panel}
          />

          <MapControls compass={false} />
        </Map>

        <section aria-label={`Details of ${region.label}`} className="border-t p-4">
          <h2 className="flex items-center gap-2 font-semibold">
            <StatusIcon status={region.status} />
            {region.label}
          </h2>

          <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Latency</dt>
              <dd className="tabular-nums">
                {region.latency ? `${region.latency} ms` : 'No answer'}
              </dd>
            </div>

            <div className="flex gap-2">
              <dt className="text-muted-foreground">Uptime in 30 days</dt>
              <dd className="tabular-nums">{region.uptime}%</dd>
            </div>
          </dl>

          <div aria-hidden className="mt-3 flex h-8 items-end gap-0.5">
            {region.history.map((status, hour) => (
              <span
                key={hour}
                data-status={status}
                className="h-full flex-1 rounded-xs bg-chart-4 data-[status=down]:h-1/4 data-[status=down]:bg-destructive data-[status=slow]:h-2/3 data-[status=slow]:bg-chart-3"
              />
            ))}
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {trouble ? `${hours(trouble)} with problems` : 'No problems'} in the last 24 hours
          </p>
        </section>
      </div>

      <aside className="shrink-0 border-t md:w-64 md:overflow-y-auto md:border-t-0 md:border-l">
        <h2 className="px-4 pt-4 font-semibold">Regions</h2>
        <div ref={setPanel} className="p-2" />
      </aside>
    </div>
  )
}
