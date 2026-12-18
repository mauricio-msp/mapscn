import type { FeatureCollection } from 'geojson'

import countries from '@/registry/data/countries.json'
import sphere from '@/registry/data/sphere.json'
import { Map } from '@/registry/map/map'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapSpin } from '@/registry/map/map-spin'

export default function SpinBasic() {
  return (
    <Map
      label="Turning globe"
      center={[-30, 15]}
      zoom={1.4}
      blank
      projection="globe"
      className="h-full"
    >
      <MapGeoJSON
        data={sphere as FeatureCollection}
        fill="--primary"
        fillOpacity={0.15}
        strokeWidth={0}
      />

      <MapGeoJSON
        data={countries as FeatureCollection}
        fill="--primary"
        fillOpacity={0.85}
        stroke="--background"
        strokeWidth={0.75}
      />

      <MapSpin speed={8} />
    </Map>
  )
}
