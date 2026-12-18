import { engineIds, engineLabels, type EngineId } from './engine-info.ts'

export interface RegistryItem {
  name: string
  title: string
  description: string
  /** Paths inside `src/registry`. */
  files: string[]
}

const component = (name: string, title: string, description: string, extra: string[] = []) => ({
  name,
  title,
  description,
  files: [name, ...extra].map((file) => `map/${file}.tsx`),
})

export const components: RegistryItem[] = [
  {
    name: 'map',
    title: 'Map',
    description:
      'Map, controls, markers, popups and the engine contract. Needs a setup item first, because it reads lib/map-engine.ts.',
    files: [
      'map/map.tsx',
      'map/map-controls.tsx',
      'map/map-marker.tsx',
      'map/marker-content.tsx',
      'map/marker-popup.tsx',
      'map/marker-tooltip.tsx',
      'map/map-popup.tsx',
      'map/map-user-location.tsx',
      'map/use-layer.ts',
      'map/geo.ts',
    ],
  },
  component(
    'map-route',
    'Map Route',
    'Lines, progress along a route and a marker that follows it.',
    ['route-progress', 'route-marker'],
  ),
  component('map-arc', 'Map Arc', 'Curved connections between two places.'),
  component('map-geojson', 'Map GeoJSON', 'Areas with a fill and an outline for each feature.'),
  component(
    'map-cluster',
    'Map Cluster',
    'Groups nearby points and zooms in when one is activated.',
  ),
  component('map-dots', 'Map Dots', 'Areas filled with a grid of dots.'),
  component('map-spin', 'Map Spin', 'Slow rotation for globes, with a pause button.'),
  component('map-list', 'Map List', 'The same data as a list, for people who cannot use the map.'),
]

export const engineItems = engineIds.map((id) => ({
  id,
  name: `engine-${id}`,
  title: `${engineLabels[id]} engine`,
  description: `Only the ${engineLabels[id]} adapter. It leaves lib/map-engine.ts as it is.`,
  files: [`engines/${id}.ts`],
}))

const calls: Record<EngineId, string> = {
  maplibre: 'maplibre()',
  mapbox: 'mapbox({ accessToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN })',
  google: `google({
  apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  mapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID,
})`,
  leaflet: 'leaflet()',
}

/** The whole `lib/map-engine.ts` that `setup-*` writes. */
export const engineFile = (id: EngineId) => `import { ${id} } from '@/components/map/engines/${id}'

export const mapEngine = ${calls[id]}
`

/** Rewrites imports from this repository to the paths used after the installation. */
export const toInstalledPaths = (code: string) =>
  code
    .replaceAll('@/registry/map/', '@/components/map/')
    .replaceAll('@/registry/engines/', '@/components/map/engines/')
    .replaceAll('@/registry/blocks/', '@/components/blocks/')
    .replaceAll('@/registry/data/', '@/components/map/data/')
