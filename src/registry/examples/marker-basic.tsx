import { Map } from '@/registry/map/map'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerLabel } from '@/registry/map/marker-content'
import { MarkerTooltip } from '@/registry/map/marker-tooltip'

export default function MarkerBasic() {
  return (
    <Map label="Ferry terminals in Istanbul" center={[29.0, 41.02]} zoom={11.4} className="h-full">
      <MapMarker at={[28.977, 41.017]} label="Eminönü">
        <MarkerTooltip>Eminönü</MarkerTooltip>
      </MapMarker>

      <MapMarker at={[29.018, 40.991]} label="Kadıköy">
        <MarkerLabel>Kadıköy</MarkerLabel>
      </MapMarker>
    </Map>
  )
}
