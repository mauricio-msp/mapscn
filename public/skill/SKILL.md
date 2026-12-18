---
name: map-components
description: Use when adding or changing maps in a project that has components/map (Map, MapMarker, MapRoute, MapArc, MapGeoJSON, MapCluster, MapDots, MapSpin, MapList) with MapLibre, Mapbox, Google Maps or Leaflet.
---

# Map components

The components in `components/map` draw on a contract (`engine.ts`). One adapter in `components/map/engines` connects it to a map library. The active engine is created in `lib/map-engine.ts`.

## Rules

1. Coordinates are `[lng, lat]`, always. Never `[lat, lng]`.
2. Zoom uses 512px tiles. A zoom copied from Leaflet or Google Maps is one level too high: subtract 1.
3. Only files in `components/map/engines` import `maplibre-gl`, `mapbox-gl`, `leaflet` or `google.maps`. Everything else uses the components or `useMap()`.
4. `Map` needs `label`, with a name for what it shows, and a height in `className`.
5. `Map` is a Client Component that imports the engine by itself. Never pass an engine from a Server Component.
6. Keep `data`, `path` and `items` stable between renders: a constant or `useMemo`.
7. Optional features are missing properties. Test `if (map.camera3d)` before using them.
8. Add `MapList` with the same items whenever the map shows lines, areas, points or clusters.

## Components

| Component                                                      | Use                                                                                             |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `Map`                                                          | `label`, `center`, `zoom`, or `viewport` with `onViewportChange`; `blank`; `projection="globe"` |
| `MapControls`                                                  | `zoom`, `compass`, `locate`, `fullscreen`, `position`                                           |
| `MapMarker`                                                    | `at`, `label`, `onClick`, `draggable` with `onDragEnd`                                          |
| `MarkerContent`, `MarkerLabel`, `MarkerTooltip`, `MarkerPopup` | Children of `MapMarker`                                                                         |
| `MapPopup`                                                     | `at`, `label`, `onClose`; render it only while it is open                                       |
| `MapRoute`                                                     | `path`, `color`, `width`, `dash`, `front`                                                       |
| `RouteProgress`, `RouteMarker`                                 | Same `path` as the route, with `progress` from 0 to 1                                           |
| `MapArc`                                                       | `from`, `to`, `curvature`                                                                       |
| `MapGeoJSON`                                                   | `data`, `styleFeature`, `hoverStyle`, `onClick`                                                 |
| `MapCluster`                                                   | `items` with `at`, `onSelect`                                                                   |
| `MapDots`                                                      | `data` with polygons, `spacing`, `grid="sphere"` on a globe                                     |
| `MapSpin`                                                      | `speed`, `paused`. Turns a globe and has its own pause button                                   |
| `MapList`                                                      | `label`, `items` with `id`, `at` and `label`                                                    |

## Example

```tsx
<Map label="Stores in Lisbon" center={[-9.14, 38.72]} zoom={11} className="h-96">
  <MapMarker at={[-9.14, 38.71]} label="Baixa store">
    <MarkerPopup>Open until 20:00</MarkerPopup>
  </MapMarker>
  <MapControls />
</Map>
```

## Common mistakes

- Using `var(--primary)` in a layer. Pass `color="--primary"`, or call `readToken('--primary')` for your own layers.
- Creating the engine during render. It remounts the map each time.
- Installing another `setup-*` item to change engines. It overwrites `lib/map-engine.ts`. Install `engine-*` and edit that file.
- Showing routes from Google services on another engine. The terms of Google do not allow it.
- More than a few hundred `MapMarker`. Use `MapCluster`, or `map.addPoints()`.
