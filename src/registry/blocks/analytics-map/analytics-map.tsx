'use client'

import { useState } from 'react'

import { Breakdown } from '@/registry/blocks/analytics-map/breakdown'
import { countries, devices, pages } from '@/registry/blocks/analytics-map/data'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'
import { MarkerPopup } from '@/registry/map/marker-popup'

const number = new Intl.NumberFormat('en')
const total = devices.reduce((sum, { visits }) => sum + visits, 0)

const sizeOf = (visits: number) => {
  if (visits > 10000) return 'large'

  return visits > 4500 ? 'medium' : 'small'
}

export function AnalyticsMap() {
  const [selectedId, setSelectedId] = useState<string>()

  const items = countries.map((country) => ({
    ...country,
    description: `${number.format(country.visits)} visits`,
  }))

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-background text-foreground lg:flex-row lg:overflow-hidden">
      <div className="flex shrink-0 grow flex-col lg:min-w-0 lg:flex-1">
        <header className="flex flex-wrap items-baseline justify-between gap-x-6 border-b p-4">
          <h1 className="text-lg font-semibold">Visits by country</h1>

          <p className="text-sm">
            <strong className="text-2xl tabular-nums">{number.format(total)}</strong> in the last 30
            days
          </p>
        </header>

        <Map label="Visits by country" center={[10, 22]} zoom={0.9} className="min-h-80 flex-1">
          {countries.map(({ id, label, at, visits, change }) => (
            <MapMarker key={id} at={at} label={`${label}, ${number.format(visits)} visits`}>
              <MarkerContent
                data-size={sizeOf(visits)}
                className="size-5 rounded-full border-2 border-primary bg-primary/40 data-[size=large]:size-12 data-[size=medium]:size-8"
              />

              <MarkerPopup>
                <p className="font-semibold">{label}</p>
                <p>{number.format(visits)} visits</p>
                <p className="text-muted-foreground">
                  {Math.abs(change)}% {change < 0 ? 'less' : 'more'} than the month before
                </p>
              </MarkerPopup>
            </MapMarker>
          ))}

          <MapList
            label="Countries"
            items={items}
            selectedId={selectedId}
            onSelect={({ id }) => setSelectedId(id)}
            zoom={2.5}
          />

          <MapControls compass={false} />
        </Map>
      </div>

      <aside
        aria-label="Details"
        className="grid shrink-0 gap-8 border-t p-4 sm:grid-cols-2 lg:w-72 lg:grid-cols-1 lg:content-start lg:overflow-y-auto lg:border-t-0 lg:border-l"
      >
        <Breakdown title="Pages" items={pages} />
        <Breakdown title="Devices" items={devices} />
      </aside>
    </div>
  )
}
