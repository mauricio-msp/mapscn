import { engineLabels, type EngineId } from '@/lib/engine-info'
import { google } from '@/registry/engines/google'
import { leaflet } from '@/registry/engines/leaflet'
import { mapbox } from '@/registry/engines/mapbox'
import { maplibre } from '@/registry/engines/maplibre'
import type { MapEngine } from '@/registry/map/engine'

export interface EngineEntry {
  label: string
  engine: MapEngine
  /** Environment variable that must be set before the engine can run. */
  missingKey?: string
}

const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
const googleMapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID

export const engines: Record<EngineId, EngineEntry> = {
  maplibre: { label: engineLabels.maplibre, engine: maplibre() },
  mapbox: {
    label: engineLabels.mapbox,
    engine: mapbox({ accessToken: mapboxToken }),
    missingKey: mapboxToken ? undefined : 'NEXT_PUBLIC_MAPBOX_TOKEN',
  },
  google: {
    label: engineLabels.google,
    engine: google({ apiKey: googleKey, mapId: googleMapId || undefined }),
    missingKey: googleKey ? undefined : 'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY',
  },
  leaflet: { label: engineLabels.leaflet, engine: leaflet() },
}
