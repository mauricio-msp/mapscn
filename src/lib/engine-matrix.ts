import type { EngineId } from '@/lib/engine-info'

export interface Support {
  value: 'yes' | 'no' | 'partial'
  /** `tested`: passes the contract suite. `typed`: written against the vendor types and docs, never run with a key. `docs`: stated by the vendor. */
  evidence: 'tested' | 'typed' | 'docs'
  note?: string
}

export interface MatrixRow {
  feature: string
  support: Record<EngineId, Support>
}

const tested: Support = { value: 'yes', evidence: 'tested' }
const typed: Support = { value: 'yes', evidence: 'typed' }
const docs: Support = { value: 'yes', evidence: 'docs' }
const no: Support = { value: 'no', evidence: 'docs' }

export const engineMatrix: MatrixRow[] = [
  {
    feature: 'Markers and controls',
    support: { maplibre: tested, mapbox: typed, google: typed, leaflet: tested },
  },
  {
    feature: 'Lines, shapes and points',
    support: { maplibre: tested, mapbox: typed, google: typed, leaflet: tested },
  },
  {
    feature: 'Theme change without remounting',
    support: {
      maplibre: tested,
      mapbox: typed,
      google: { ...no, note: 'colorScheme is only read when the map is created.' },
      leaflet: tested,
    },
  },
  {
    feature: 'Pitch and rotation',
    support: {
      maplibre: tested,
      mapbox: typed,
      google: { value: 'partial', evidence: 'typed', note: 'Vector maps only.' },
      leaflet: no,
    },
  },
  {
    feature: 'Globe',
    support: { maplibre: tested, mapbox: typed, google: no, leaflet: no },
  },
  {
    feature: 'Native heatmap',
    support: {
      maplibre: tested,
      mapbox: typed,
      google: { ...no, note: 'Google removed the Heatmap Layer in May 2026.' },
      leaflet: no,
    },
  },
  {
    feature: 'Blank basemap',
    support: {
      maplibre: tested,
      mapbox: typed,
      google: { ...typed, note: 'Uses a custom map type with empty tiles.' },
      leaflet: tested,
    },
  },
  {
    feature: 'Own gesture hint',
    support: {
      maplibre: tested,
      mapbox: { ...no, note: 'The vendor shows its own hint and sends no event.' },
      google: { ...no, note: 'The vendor shows its own hint and sends no event.' },
      leaflet: tested,
    },
  },
  {
    feature: 'Full cleanup on destroy',
    support: {
      maplibre: tested,
      mapbox: typed,
      google: {
        value: 'partial',
        evidence: 'typed',
        note: 'The SDK has no destroy method and keeps a few listeners on the document.',
      },
      leaflet: tested,
    },
  },
  {
    feature: 'Needs a key',
    support: { maplibre: no, mapbox: docs, google: docs, leaflet: no },
  },
]
