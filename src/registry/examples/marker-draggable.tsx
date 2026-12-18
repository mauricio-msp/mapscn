'use client'

import { useState } from 'react'

import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapMarker } from '@/registry/map/map-marker'

export default function MarkerDraggable() {
  const [at, setAt] = useState<LngLat>([4.895, 52.37])

  return (
    <div className="flex h-full flex-col">
      <Map label="Pickup point" center={[4.895, 52.37]} zoom={12} className="min-h-0 flex-1">
        <MapMarker at={at} label="Pickup point" draggable onDragEnd={setAt} />
      </Map>

      <p className="border-t p-3 text-sm">
        Pickup at {at[1].toFixed(4)}, {at[0].toFixed(4)}. Drag the marker, use the arrow keys, or
        click it and then click a new place.
      </p>
    </div>
  )
}
