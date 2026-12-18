'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { useEffect } from 'react'

import earthquakes from '@/registry/data/earthquakes.json'
import { useMap } from '@/registry/map/context'
import { Map } from '@/registry/map/map'
import { readToken } from '@/registry/map/token'
import { useDocumentTheme } from '@/registry/map/use-document-theme'

const data: FeatureCollection = {
  type: 'FeatureCollection',
  features: earthquakes.map(([lng, lat, magnitude]) => ({
    type: 'Feature',
    properties: { magnitude },
    geometry: { type: 'Point', coordinates: [lng, lat] },
  })),
}

function Earthquakes() {
  const map = useMap()
  const theme = useDocumentTheme()

  useEffect(() => {
    if (!map) return

    const color = readToken('--primary')

    const layer = map.addPoints(data, ({ properties }: Feature) => ({
      color,
      radius: 1.5 * (properties!.magnitude - 3.5),
      opacity: 0.5,
    }))

    return () => layer.remove()
  }, [map, theme])

  return null
}

export default function PointsLayer() {
  return (
    <Map label="Earthquakes in 2025" center={[120, 10]} zoom={1.6} className="h-full">
      <Earthquakes />
    </Map>
  )
}
