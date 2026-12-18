import type { FeatureCollection } from 'geojson'

import countries from '@/registry/data/countries.json'
import { Map } from '@/registry/map/map'
import { MapDots } from '@/registry/map/map-dots'

export default function DotsGlobe() {
  return (
    <Map
      label="Globe in dots"
      center={[-30, 15]}
      zoom={1.4}
      blank
      projection="globe"
      className="h-full"
    >
      <MapDots data={countries as FeatureCollection} spacing={2} radius={2} grid="sphere" />
    </Map>
  )
}
