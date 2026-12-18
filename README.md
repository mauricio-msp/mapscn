<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg" />
  <img src=".github/assets/logo-light.svg" alt="mapscn" width="380" />
</picture>

**Map components for React. One API for MapLibre, Mapbox, Google Maps and Leaflet.**

[Install](#install) | [Engines](#engines) | [Components](#components) | [Blocks](#blocks) | [Develop](#develop)

[![CI](https://github.com/mauricio-msp/mapscn/actions/workflows/ci.yml/badge.svg)](https://github.com/mauricio-msp/mapscn/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-a21caf.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-be123c.svg)](https://react.dev)
[![Stars](https://img.shields.io/github/stars/mauricio-msp/mapscn?color=c026d3)](https://github.com/mauricio-msp/mapscn/stargazers)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/home-dark.webp" />
  <img src=".github/assets/home-light.webp" alt="The mapscn home page: a route drawn on a map, with buttons to change the map engine" width="880" />
</picture>

</div>

## What you get

- **Change the engine in one file.** Your pages import the components, and only `lib/map-engine.ts` knows the map library.
- **Your code, your theme.** The shadcn CLI copies the files to your project, and the colors come from your own tokens.
- **Light and dark.** Lines, areas and markers follow the theme.
- **Accessible.** Keyboard, focus, reduced motion, and a list with the same data for people who cannot use the map.
- **Small.** The map library only loads when a map gets close to the screen.
- **An agent skill**, so your coding agent writes maps the right way.

## Install

You need React, Tailwind CSS v4 and shadcn/ui. Replace `YOUR-DOMAIN` with the address where the site is published, or with `http://localhost:3000` while it runs on your computer.

```bash
npx shadcn@latest registry add "@mapscn=https://YOUR-DOMAIN/r/{name}.json"
npx shadcn@latest add @mapscn/setup-maplibre
```

## Use

```tsx
import { Map } from '@/components/map/map'
import { MapControls } from '@/components/map/map-controls'
import { MapMarker } from '@/components/map/map-marker'

export default function Page() {
  return (
    <Map label="Lisbon" center={[-9.14, 38.72]} zoom={11} className="h-96">
      <MapMarker at={[-9.14, 38.72]} label="Lisbon" />
      <MapControls />
    </Map>
  )
}
```

Coordinates are always longitude first, then latitude.

## Engines

To change the engine, install another adapter and edit `lib/map-engine.ts`:

```bash
npx shadcn@latest add @mapscn/engine-leaflet
```

```ts
import { leaflet } from '@/components/map/engines/leaflet'

export const mapEngine = leaflet()
```

| Engine      | Setup item        | Key | State                                                  |
| ----------- | ----------------- | --- | ------------------------------------------------------ |
| MapLibre    | `setup-maplibre`  | No  | Passes the contract, component, keyboard and axe tests |
| Leaflet     | `setup-leaflet`   | No  | Passes the contract, component, keyboard and axe tests |
| Mapbox      | `setup-mapbox`    | Yes | Written and compiled, **not verified**                 |
| Google Maps | `setup-google`    | Yes | Written and compiled, **not verified**                 |

Without a key, the Mapbox and Google Maps tests are reported as skipped, never as passed.

## Components

| Item          | What it has                                                |
| ------------- | ---------------------------------------------------------- |
| `map`         | Map, controls, markers, popups and the engine contract     |
| `map-route`   | Lines, progress along a route and a marker that follows it |
| `map-arc`     | Curved connections between two places                      |
| `map-geojson` | Areas with a fill and an outline for each feature          |
| `map-cluster` | Groups of nearby points                                    |
| `map-dots`    | Areas filled with a grid of dots                           |
| `map-spin`    | Slow rotation for globes, with a pause button              |
| `map-list`    | The same data as a list                                    |

## Blocks

Complete screens, ready to copy: `analytics-map`, `analytics-card`, `choropleth`, `realtime-visitors`, `delivery-tracker`, `uptime-monitor`, `heatmap`, `community-globe`, `logistics-network` and `store-locator`.

## Repository

| Path                    | What it has                                   |
| ----------------------- | --------------------------------------------- |
| `src/registry/map`      | The contract (`engine.ts`) and the components |
| `src/registry/engines`  | One adapter for each map library              |
| `src/registry/examples` | The examples of the documentation             |
| `src/registry/blocks`   | The blocks                                    |
| `src/content/docs`      | Documentation in English and Portuguese       |
| `public/skill/SKILL.md` | The agent skill                               |

## Develop

You need Node 24 and pnpm 10.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

To use Mapbox and Google Maps, copy `.env.example` to `.env.local` and add the keys. Restrict each key to your domain, because it reaches the browser.

| Command                      | What it does                                                                |
| ---------------------------- | --------------------------------------------------------------------------- |
| `pnpm build`                 | Builds the registry in `public/r`, then the site                            |
| `pnpm test:unit`             | Calculations, vendor imports, props tables and translations                 |
| `pnpm test:browser`          | Engine contract and components, in Chromium                                 |
| `pnpm test:e2e`              | Every page with axe in both themes, 320px, keyboard, touch, LCP and CLS     |
| `pnpm test:install maplibre` | Installs the items in a clean Next.js project and opens the map             |
| `pnpm size`                  | Size limits of the core and the adapters                                    |
| `pnpm capture`               | Takes the pictures of the site and of this file. The site has to be running |

To publish the site, set `NEXT_PUBLIC_SITE_URL` to its address and read [the basemaps guide](src/content/docs/guides/basemaps.en.mdx) to choose a map source for production. See [CONTRIBUTING.md](CONTRIBUTING.md) for the rules of the code.

## License

MIT © 2026 [Maurício Porfírio](https://github.com/mauricio-msp)

The license covers the code. The sample data keeps its own terms: the routes come from OpenStreetMap, under the ODbL. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
