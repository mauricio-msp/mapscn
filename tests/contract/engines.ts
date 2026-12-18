import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

import { google } from '@/registry/engines/google'
import { leaflet } from '@/registry/engines/leaflet'
import { mapbox } from '@/registry/engines/mapbox'
import { maplibre } from '@/registry/engines/maplibre'
import type { MapEngine } from '@/registry/map/engine'

interface Subject {
  engine: MapEngine
  missingKey?: string
  leftovers?: string[]
}

const background = (color: string) => ({
  version: 8 as const,
  sources: {},
  layers: [{ id: 'background', type: 'background' as const, paint: { 'background-color': color } }],
})

const tile = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="${color}"/></svg>`,
  )}`

const styles = { light: background('#ffffff'), dark: background('#000000') }
const accessToken = import.meta.env.NEXT_PUBLIC_MAPBOX_TOKEN
const apiKey = import.meta.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
const mapId = import.meta.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || undefined

export const subjects: Subject[] = [
  { engine: maplibre({ ...styles, workerUrl }) },
  {
    engine: leaflet({
      light: tile('#ffffff'),
      dark: tile('#000000'),
      attribution: 'Test tiles',
    }),
  },
  {
    engine: mapbox({ ...styles, accessToken }),
    missingKey: accessToken ? undefined : 'NEXT_PUBLIC_MAPBOX_TOKEN',
  },
  {
    engine: google({ apiKey, mapId, vector: false }),
    leftovers: ['visibilitychange'],
    missingKey: apiKey ? undefined : 'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY',
  },
]

export const titleOf = ({ engine, missingKey }: Subject) =>
  missingKey ? `${engine.name} (NOT VERIFIED, needs ${missingKey})` : engine.name
