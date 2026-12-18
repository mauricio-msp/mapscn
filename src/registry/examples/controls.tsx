import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'

export default function Controls() {
  return (
    <Map label="Cape Town" center={[18.43, -33.95]} zoom={11} className="h-full">
      <MapControls zoom compass locate fullscreen position="top-right" />
    </Map>
  )
}
