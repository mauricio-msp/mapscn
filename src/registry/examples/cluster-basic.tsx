import earthquakes from '@/registry/data/earthquakes.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapCluster } from '@/registry/map/map-cluster'
import { MapControls } from '@/registry/map/map-controls'

const items = earthquakes.map(([lng, lat, magnitude]) => ({
  at: [lng, lat] as LngLat,
  magnitude,
}))

export default function ClusterBasic() {
  return (
    <Map label="Earthquakes in 2025" center={[120, 10]} zoom={2} className="h-full">
      <MapCluster items={items} />
      <MapControls />
    </Map>
  )
}
