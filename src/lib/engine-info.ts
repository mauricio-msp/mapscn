export type EngineId = 'maplibre' | 'mapbox' | 'google' | 'leaflet'

export const engineLabels: Record<EngineId, string> = {
  maplibre: 'MapLibre',
  mapbox: 'Mapbox',
  google: 'Google Maps',
  leaflet: 'Leaflet',
}

export const engineIds = Object.keys(engineLabels) as EngineId[]

export const DEFAULT_ENGINE: EngineId = 'maplibre'

export function toEngineId(value: string | null): EngineId {
  return engineIds.find((id) => id === value) ?? DEFAULT_ENGINE
}
