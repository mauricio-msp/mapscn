import type { FeatureCollection } from 'geojson'

import { Map } from '@/registry/map/map'
import { MapGeoJSON } from '@/registry/map/map-geojson'

const ZONE: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: 'center',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [13.35, 52.5],
            [13.37, 52.535],
            [13.41, 52.545],
            [13.45, 52.53],
            [13.45, 52.5],
            [13.41, 52.485],
            [13.35, 52.5],
          ],
        ],
      },
    },
  ],
}

export default function GeoJSONBasic() {
  return (
    <Map label="Delivery zone in Berlin" center={[13.4, 52.515]} zoom={11} className="h-full">
      <MapGeoJSON data={ZONE} fill="#8b5cf6" stroke="#7c3aed" strokeWidth={3} />
    </Map>
  )
}
