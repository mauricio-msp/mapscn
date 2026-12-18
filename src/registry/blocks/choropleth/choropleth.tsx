'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { useState } from 'react'

import { opacityOf, STEPS, values } from '@/registry/blocks/choropleth/data'
import world from '@/registry/data/countries.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapPopup } from '@/registry/map/map-popup'

interface Hovered {
  name: string
  at: LngLat
}

const HOVER = { strokeWidth: 2.5 }

const ranking = [...values].toSorted(([, a], [, b]) => b - a)

const styleFeature = ({ properties }: Feature) => ({
  fillOpacity: opacityOf(values.get(properties?.name) ?? 0),
})

export function Choropleth() {
  const [hovered, setHovered] = useState<Hovered | null>(null)

  return (
    <div className="flex h-full flex-col bg-background text-foreground lg:flex-row">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <h1 className="border-b p-4 text-lg font-semibold">Orders delivered on time</h1>

        <Map label="Orders delivered on time" center={[10, 25]} zoom={0.9} blank className="flex-1">
          <MapGeoJSON
            data={world as FeatureCollection}
            strokeWidth={0.6}
            styleFeature={styleFeature}
            hoverStyle={HOVER}
            onHover={(feature, at) =>
              setHovered(feature && at && { name: feature.properties?.name, at })
            }
          />

          {hovered && (
            <MapPopup at={hovered.at} label={hovered.name} className="pointer-events-none">
              <p className="font-semibold">{hovered.name}</p>
              <p>{values.get(hovered.name)}% on time</p>
            </MapPopup>
          )}

          <MapControls compass={false} />
        </Map>

        <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t p-3 text-sm">
          {STEPS.map(({ from, label, opacity }) => (
            <li key={from} className="flex items-center gap-2">
              <svg viewBox="0 0 16 16" aria-hidden className="size-4">
                <rect
                  x="0.5"
                  y="0.5"
                  width="15"
                  height="15"
                  fillOpacity={opacity}
                  className="fill-primary stroke-primary"
                />
              </svg>
              {label}
            </li>
          ))}
        </ul>
      </div>

      <section
        aria-label="All countries"
        tabIndex={0}
        className="h-56 shrink-0 overflow-y-auto border-t lg:h-full lg:w-72 lg:border-t-0 lg:border-l"
      >
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-muted">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">
                Country
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                On time
              </th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {ranking.map(([name, value]) => (
              <tr key={name}>
                <th scope="row" className="px-4 py-1.5 font-normal">
                  {name}
                </th>
                <td className="px-4 py-1.5 text-right tabular-nums">{value}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
