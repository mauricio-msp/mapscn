import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'

export default function MapBasic() {
  return (
    <Map label="Lisbon" center={[-9.14, 38.72]} zoom={11} className="h-full">
      <MapControls />
    </Map>
  )
}
