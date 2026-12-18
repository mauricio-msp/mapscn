import type { Feature, FeatureCollection } from 'geojson'

import countries from '@/registry/data/countries.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'

const MARKETS: { name: string; users: string; at: LngLat; color: string }[] = [
  { name: 'Brazil', users: '7.4k', at: [-52, -10], color: '#22c55e' },
  { name: 'Germany', users: '5.1k', at: [10, 51], color: '#f97316' },
  { name: 'India', users: '4.8k', at: [79, 22], color: '#8b5cf6' },
  { name: 'Australia', users: '2.6k', at: [134, -25], color: '#0ea5e9' },
]

const styleFeature = ({ properties }: Feature) => {
  const market = MARKETS.find(({ name }) => name === properties!.name)

  return market && { fill: market.color }
}

export default function BasemapBlank() {
  return (
    <Map label="Users by market" center={[15, 22]} zoom={0.7} blank className="h-full">
      <MapGeoJSON
        data={countries as FeatureCollection}
        fill="--input"
        fillOpacity={1}
        stroke="--background"
        strokeWidth={0.75}
        styleFeature={styleFeature}
      />

      {MARKETS.map(({ name, users, at }) => (
        <MapMarker key={name} at={at} offset={[0, -28]} label={`${name}, ${users} users`}>
          <MarkerContent className="rounded-md border bg-background px-2 py-1 text-xs whitespace-nowrap shadow-sm">
            {name} <span className="font-semibold tabular-nums">{users}</span>
          </MarkerContent>
        </MapMarker>
      ))}
    </Map>
  )
}
