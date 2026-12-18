'use client'

import { useState } from 'react'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { leaflet } from '@/registry/engines/leaflet'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'

const OSM =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

const tiles = (url: string, attribution: string, maxNativeZoom: number) =>
  leaflet({ light: url, dark: url, attribution, maxNativeZoom })

const BASEMAPS = {
  topographic: {
    label: 'Topographic',
    engine: tiles(
      'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
      `${OSM}, SRTM | <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)`,
      17,
    ),
  },
  streets: {
    label: 'Streets',
    engine: tiles('https://tile.openstreetmap.org/{z}/{x}/{y}.png', OSM, 19),
  },
  cycling: {
    label: 'Cycling',
    engine: tiles(
      'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
      `${OSM} | <a href="https://www.cyclosm.org">CyclOSM</a>`,
      19,
    ),
  },
  satellite: {
    label: 'Satellite',
    engine: tiles(
      'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}',
      '<a href="https://basemap.nationalmap.gov/">USGS The National Map</a>',
      16,
    ),
  },
}

type BasemapId = keyof typeof BASEMAPS

const LABELS = Object.fromEntries(
  Object.entries(BASEMAPS).map(([id, { label }]) => [id, label]),
) as Record<BasemapId, string>

export default function BasemapTiles() {
  const [id, setId] = useState<BasemapId>('topographic')

  return (
    <Map
      label="Yosemite Valley"
      center={[-119.57, 37.74]}
      zoom={11}
      engine={BASEMAPS[id].engine}
      className="h-full"
    >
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
