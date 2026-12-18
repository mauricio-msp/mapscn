import type { FeatureCollection } from 'geojson'

import countries from '@/registry/data/countries.json'
import sphere from '@/registry/data/sphere.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapArc } from '@/registry/map/map-arc'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent, MarkerLabel } from '@/registry/map/marker-content'

const HUB = { name: 'São Paulo', at: [-46.47, -23.43] as LngLat }

const DESTINATIONS: { name: string; at: LngLat; color: string }[] = [
  { name: 'New York', at: [-73.78, 40.64], color: '#3b82f6' },
  { name: 'Lisbon', at: [-9.13, 38.77], color: '#8b5cf6' },
  { name: 'Dakar', at: [-17.07, 14.67], color: '#d946ef' },
  { name: 'Luanda', at: [13.23, -8.86], color: '#f43f5e' },
  { name: 'Johannesburg', at: [28.24, -26.13], color: '#f97316' },
  { name: 'Santiago', at: [-70.79, -33.39], color: '#eab308' },
  { name: 'Lima', at: [-77.11, -12.02], color: '#22c55e' },
  { name: 'Mexico City', at: [-99.07, 19.44], color: '#06b6d4' },
]

export default function ArcBasic() {
  return (
    <Map
      label="Flights from São Paulo"
      center={[-38, 4]}
      zoom={1.3}
      blank
      projection="globe"
      className="h-full bg-background"
    >
      <MapGeoJSON
        data={sphere as FeatureCollection}
        fill="--input"
        fillOpacity={0.8}
        strokeWidth={0}
      />

      <MapGeoJSON
        data={countries as FeatureCollection}
        fill="--muted-foreground"
        fillOpacity={0.45}
        stroke="--background"
        strokeWidth={0.6}
      />

      {DESTINATIONS.map(({ name, at, color }) => (
        <MapArc key={name} from={HUB.at} to={at} color={color} width={2.5} />
      ))}

      {DESTINATIONS.map(({ name, at }) => (
        <MapMarker key={name} at={at} label={name}>
          <MarkerContent className="size-2.5 rounded-full border-2 border-white bg-neutral-900 shadow" />
          <MarkerLabel>{name}</MarkerLabel>
        </MapMarker>
      ))}

      <MapMarker at={HUB.at} label={HUB.name}>
        <MarkerContent className="size-4 rounded-full border-2 border-primary-foreground bg-primary shadow-md" />
        <MarkerLabel>{HUB.name}</MarkerLabel>
      </MapMarker>
    </Map>
  )
}
