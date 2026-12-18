import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapArc } from '@/registry/map/map-arc'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerLabel } from '@/registry/map/marker-content'

const PLACES: { name: string; at: LngLat }[] = [
  { name: 'Warehouse', at: [-46.63, -23.55] },
  { name: 'Campinas', at: [-47.06, -22.91] },
  { name: 'Santos', at: [-46.33, -23.96] },
  { name: 'São José', at: [-45.89, -23.18] },
]

export default function MapBlank() {
  return (
    <Map label="Warehouse and stores" center={[-46.5, -23.45]} zoom={7.6} blank className="h-full">
      {PLACES.slice(1).map(({ name, at }) => (
        <MapArc key={name} from={PLACES[0].at} to={at} />
      ))}

      {PLACES.map(({ name, at }) => (
        <MapMarker key={name} at={at} label={name}>
          <MarkerLabel>{name}</MarkerLabel>
        </MapMarker>
      ))}
    </Map>
  )
}
