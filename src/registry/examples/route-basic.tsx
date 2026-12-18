import routes from '@/registry/data/routes.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapMarker } from '@/registry/map/map-marker'
import { MapRoute } from '@/registry/map/map-route'
import { MarkerLabel } from '@/registry/map/marker-content'

const path = routes[0].path as LngLat[]

export default function RouteBasic() {
  return (
    <Map
      label="Drive from Fortaleza to Cascavel"
      center={[-38.38, -3.93]}
      zoom={8.8}
      className="h-full"
    >
      <MapRoute path={path} color="--primary-foreground" width={9} />
      <MapRoute path={path} color="--primary" width={5} />

      <MapMarker at={path[0]} label="Fortaleza">
        <MarkerLabel>Fortaleza</MarkerLabel>
      </MapMarker>

      <MapMarker at={path.at(-1)!} label="Cascavel">
        <MarkerLabel>Cascavel</MarkerLabel>
      </MapMarker>
    </Map>
  )
}
