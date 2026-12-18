import { engineIds, type EngineId } from './engine-info.ts'

export interface Example {
  title: string
  /** Registry item that the example needs. */
  item: string
  /** Page that shows it. */
  page: string
  engines?: EngineId[]
  /** Shown with "Not available in ..." when the engine is not in `engines`. */
  reason?: string
}

const globe = {
  engines: ['maplibre', 'mapbox'] as EngineId[],
  reason: 'This example needs a globe, and this engine only draws flat maps.',
}

export const examples = {
  'arc-animated': { title: 'Animated arcs', item: 'map-route', page: 'arcs' },
  'geojson-zones': { title: 'Delivery zones', item: 'map-geojson', page: 'geojson' },
  'geojson-choropleth': { title: 'Values by country', item: 'map-geojson', page: 'geojson' },
  'basemap-styles': {
    title: 'Types of map',
    item: 'map',
    page: 'basemaps',
    engines: ['maplibre'] as EngineId[],
    reason: 'These styles are made for MapLibre. The table below has options for each engine.',
  },
  'basemap-tiles': {
    title: 'Raster tiles',
    item: 'map',
    page: 'basemaps',
    engines: ['leaflet'] as EngineId[],
    reason: 'This example uses the Leaflet adapter.',
  },
  'basemap-blank': { title: 'Your own basemap', item: 'map-geojson', page: 'basemaps' },
  'spin-basic': { title: 'Turning globe', item: 'map-spin', page: 'rotation', ...globe },
  'map-basic': { title: 'Basic map', item: 'map', page: 'map' },
  'map-controlled': { title: 'Controlled viewport', item: 'map', page: 'map' },
  'map-blank': { title: 'No basemap', item: 'map-arc', page: 'map' },
  controls: { title: 'Map controls', item: 'map', page: 'controls' },
  'marker-basic': { title: 'Markers', item: 'map', page: 'markers' },
  'marker-popup': { title: 'Rich popup', item: 'map', page: 'markers' },
  'marker-draggable': { title: 'Draggable marker', item: 'map', page: 'markers' },
  'popup-place': { title: 'Popup on any place', item: 'map', page: 'popups' },
  'popup-arrow': { title: 'Popup with an arrow', item: 'map', page: 'popups' },
  'route-basic': { title: 'Route', item: 'map-route', page: 'routes' },
  'route-progress': { title: 'Route progress', item: 'map-route', page: 'routes' },
  'route-options': { title: 'Choose a route', item: 'map-route', page: 'routes' },
  'arc-basic': { title: 'Arcs', item: 'map-arc', page: 'arcs' },
  'arc-interactive': { title: 'Interactive arcs', item: 'map-arc', page: 'arcs' },
  'list-basic': { title: 'Map with a list', item: 'map-list', page: 'list' },
  'geojson-basic': { title: 'One area', item: 'map-geojson', page: 'geojson' },
  'geojson-overlay': { title: 'Selectable areas', item: 'map-geojson', page: 'geojson' },
  'dots-basic': { title: 'Dot map', item: 'map-dots', page: 'dot-map' },
  'dots-highlight': { title: 'Highlighted countries', item: 'map-dots', page: 'dot-map' },
  'dots-globe': { title: 'Dotted globe', item: 'map-dots', page: 'dot-map', ...globe },
  'cluster-basic': { title: 'Clusters', item: 'map-cluster', page: 'clusters' },
  'points-layer': { title: 'Many points in one layer', item: 'map', page: 'native-api' },
  'native-layer': {
    title: 'Buildings in 3D',
    item: 'map',
    page: 'native-api',
    engines: ['maplibre'] as EngineId[],
    reason: 'This example calls the MapLibre API and the OpenFreeMap data directly.',
  },
} satisfies Record<string, Example>

export type ExampleName = keyof typeof examples

export const exampleNames = Object.keys(examples) as ExampleName[]

export const enginesOf = (name: ExampleName): EngineId[] =>
  (examples[name] as Example).engines ?? engineIds
