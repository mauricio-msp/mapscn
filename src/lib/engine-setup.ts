import type { EngineId } from './engine-info.ts'

interface EngineSetup {
  /** npm packages that the engine item installs. */
  packages: string[]
  /** Types that the engine item installs for development. */
  types?: string
  env: { name: string; optional?: boolean }[]
  /** Where the key comes from. */
  account?: { label: string; href: string }
  /** What is left to do, beyond the command. */
  steps: { text: string; link?: { label: string; href: string } }[]
}

export const engineSetups: Record<EngineId, EngineSetup> = {
  maplibre: {
    packages: ['maplibre-gl'],
    env: [],
    steps: [
      {
        text: 'The default basemap is free and has no uptime guarantee. Choose one before a launch.',
        link: { label: 'Basemaps', href: '/docs/guides/basemaps' },
      },
      {
        text: 'With Vite or a strict Content Security Policy, the worker needs one more setting.',
        link: { label: 'Web Worker', href: '/docs/guides/web-worker' },
      },
    ],
  },
  mapbox: {
    packages: ['mapbox-gl'],
    env: [{ name: 'NEXT_PUBLIC_MAPBOX_TOKEN' }],
    account: {
      label: 'Create a public token in your Mapbox account',
      href: 'https://account.mapbox.com/access-tokens/',
    },
    steps: [
      { text: 'Add URL restrictions to the token. Anyone can read it in the browser.' },
      {
        text: 'Each map that you create counts as a map load. Check the free amount.',
        link: { label: 'Mapbox pricing', href: 'https://www.mapbox.com/pricing' },
      },
      { text: 'Keep the logo and the attribution visible. The terms ask for it.' },
    ],
  },
  google: {
    packages: ['@googlemaps/js-api-loader'],
    types: '@types/google.maps',
    env: [
      { name: 'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY' },
      { name: 'NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID', optional: true },
    ],
    account: {
      label: 'Create a key for the Maps JavaScript API',
      href: 'https://developers.google.com/maps/documentation/javascript/get-api-key',
    },
    steps: [
      {
        text: 'Limit the key to your website and to the Maps JavaScript API.',
        link: {
          label: 'Credentials',
          href: 'https://console.cloud.google.com/google/maps-apis/credentials',
        },
      },
      {
        text: 'You pay by map load above a free monthly amount.',
        link: {
          label: 'Price list',
          href: 'https://developers.google.com/maps/billing-and-pricing/pricing',
        },
      },
      { text: 'Add a map ID only if you want a style made in the Google Cloud console.' },
    ],
  },
  leaflet: {
    packages: ['leaflet'],
    types: '@types/leaflet',
    env: [],
    steps: [
      {
        text: 'The default OpenStreetMap tiles do not allow heavy use. Choose others before a launch.',
        link: { label: 'Basemaps', href: '/docs/guides/basemaps' },
      },
      { text: 'Rotation, tilt and globes do not exist in this engine.' },
    ],
  },
}
