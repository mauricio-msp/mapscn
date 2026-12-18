'use client'

import { useState } from 'react'

import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapPopup } from '@/registry/map/map-popup'

const CENTER: LngLat = [-99.163, 19.427]

export default function PopupPlace() {
  const [at, setAt] = useState<LngLat | null>(CENTER)

  return (
    <Map label="Mexico City" center={CENTER} zoom={12} onClick={setAt} className="h-full">
      {at && (
        <MapPopup at={at} label="Selected place" onClose={() => setAt(null)}>
          {at[1].toFixed(4)}, {at[0].toFixed(4)}
        </MapPopup>
      )}
    </Map>
  )
}
