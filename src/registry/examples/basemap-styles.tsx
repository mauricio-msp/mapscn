'use client'

import { useEffect, useState } from 'react'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { maplibre, type MapLibreOptions } from '@/registry/engines/maplibre'
import { useMap } from '@/registry/map/context'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'

type Style = MapLibreOptions['light']

const openFreeMap = (name: string) => `https://tiles.openfreemap.org/styles/${name}`

const usgs = (name: string): Style => ({
  version: 8,
  sources: {
    usgs: {
      type: 'raster',
      tiles: [
        `https://basemap.nationalmap.gov/arcgis/rest/services/${name}/MapServer/tile/{z}/{y}/{x}`,
      ],
      tileSize: 256,
      maxzoom: 16,
      attribution: '<a href="https://basemap.nationalmap.gov/">USGS The National Map</a>',
    },
  },
  layers: [{ id: 'usgs', type: 'raster', source: 'usgs' }],
})

const one = (style: Style) => maplibre({ light: style, dark: style })

const BASEMAPS = {
  streets: { label: 'Streets', engine: one(openFreeMap('bright')), pitch: 0 },
  minimal: { label: 'Minimal', engine: maplibre(), pitch: 0 },
  buildings: { label: 'Buildings in 3D', engine: one(openFreeMap('liberty')), pitch: 60 },
  night: { label: 'Night blue', engine: one(openFreeMap('fiord')), pitch: 0 },
  satellite: { label: 'Satellite', engine: one(usgs('USGSImageryOnly')), pitch: 0 },
  topographic: { label: 'Topographic', engine: one(usgs('USGSTopo')), pitch: 0 },
}

type BasemapId = keyof typeof BASEMAPS

const LABELS = Object.fromEntries(
  Object.entries(BASEMAPS).map(([id, { label }]) => [id, label]),
) as Record<BasemapId, string>

function Pitch({ value }: { value: number }) {
  const map = useMap()

  useEffect(() => map?.camera3d?.setPitch(value), [map, value])

  return null
}

export default function BasemapStyles() {
  const [id, setId] = useState<BasemapId>('streets')
  const { engine, pitch } = BASEMAPS[id]

  return (
    <Map
      label="San Francisco"
      center={[-122.4, 37.793]}
      zoom={14.2}
      engine={engine}
      className="h-full"
    >
      <Pitch value={pitch} />
      <MapControls />

      <Select items={LABELS} value={id} onValueChange={(next) => next && setId(next)} modal={false}>
        <SelectTrigger
          aria-label="Basemap"
          className="absolute top-3 left-3 z-10 w-40 bg-background shadow-sm dark:bg-background"
        >
          <SelectValue />
        </SelectTrigger>

        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {Object.entries(LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Map>
  )
}
