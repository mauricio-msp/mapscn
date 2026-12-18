import { Clock, Store } from 'lucide-react'

import { Map } from '@/registry/map/map'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'
import { MarkerPopup } from '@/registry/map/marker-popup'

export default function MarkerRichPopup() {
  return (
    <Map label="Bakery in Copenhagen" center={[12.553, 55.69]} zoom={13} className="h-full">
      <MapMarker at={[12.5485, 55.6885]} label="Nørrebro bakery">
        <MarkerContent className="grid size-10 place-items-center rounded-full border-2 border-primary-foreground bg-primary text-primary-foreground shadow-md">
          <Store aria-hidden className="size-5" />
        </MarkerContent>

        <MarkerPopup className="w-60">
          <h3 className="font-semibold">Nørrebro bakery</h3>

          <p className="mt-1 flex items-center gap-2 text-muted-foreground">
            <Clock aria-hidden className="size-4" />
            Open until 18:00
          </p>

          <a
            href="#opening-hours"
            className="mt-3 inline-block underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            See all opening hours
          </a>
        </MarkerPopup>
      </MapMarker>
    </Map>
  )
}
