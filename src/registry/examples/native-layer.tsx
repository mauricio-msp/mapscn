'use client'

import { useEffect } from 'react'

import { mapEngine } from '@/lib/map-engine'
import type { maplibre } from '@/registry/engines/maplibre'
import { useNativeMap } from '@/registry/map/context'
import { Map } from '@/registry/map/map'

function Buildings() {
  const map = useNativeMap(mapEngine as ReturnType<typeof maplibre>)

  useEffect(() => {
    if (!map) return

    const add = () => {
      if (map.getLayer('tall-buildings') || !map.getSource('openmaptiles')) return

      map.addLayer({
        id: 'tall-buildings',
        source: 'openmaptiles',
        'source-layer': 'building',
        type: 'fill-extrusion',
        minzoom: 14,
        paint: {
          'fill-extrusion-color': '#f97316',
          'fill-extrusion-opacity': 0.7,
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
        },
      })
    }

    add()
    map.on('styledata', add)
    map.easeTo({ pitch: 55, bearing: -20, animate: false })

    return () => {
      map.off('styledata', add)
    }
  }, [map])

  return null
}

export default function NativeLayer() {
  return (
    <Map label="Buildings in Manhattan" center={[-74.01, 40.708]} zoom={15} className="h-full">
      <Buildings />
    </Map>
  )
}
