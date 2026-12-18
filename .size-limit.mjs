const external = [
  'react',
  'react-dom',
  'maplibre-gl',
  'mapbox-gl',
  'leaflet',
  '@googlemaps/js-api-loader',
  'lucide-react',
  'cn',
  '@/lib/map-engine',
]

const LOCATION = '@/registry/map/map-user-location'

const modifyEsbuildConfig = (config) => ({ ...config, external, format: 'esm', jsx: 'automatic' })

const adapter = (id, label) => ({
  name: `${label} adapter`,
  path: `src/registry/engines/${id}.ts`,
  limit: '3.5 kB',
  gzip: true,
  modifyEsbuildConfig,
})

export default [
  {
    name: 'Map, markers and controls',
    path: 'scripts/core-entry.ts',
    limit: '8 kB',
    gzip: true,
    modifyEsbuildConfig: (config) => ({
      ...modifyEsbuildConfig(config),
      external: [...external, LOCATION],
    }),
  },
  {
    name: 'User location, loaded after permission',
    path: 'src/registry/map/map-user-location.tsx',
    limit: '8 kB',
    gzip: true,
    modifyEsbuildConfig,
  },
  adapter('maplibre', 'MapLibre'),
  adapter('mapbox', 'Mapbox'),
  adapter('google', 'Google Maps'),
  adapter('leaflet', 'Leaflet'),
]
