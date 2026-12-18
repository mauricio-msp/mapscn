import type { FeatureCollection } from 'geojson'

import countries from '@/registry/data/countries.json'
import { Map } from '@/registry/map/map'
import { MapDots } from '@/registry/map/map-dots'

export default function DotsBasic() {
  return (
    <Map label="World in dots" center={[10, 25]} zoom={0.8} blank className="h-full">
      <MapDots data={countries as FeatureCollection} spacing={2.5} radius={2} />
    </Map>
  )
}
