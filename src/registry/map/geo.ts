import type { Feature, FeatureCollection, Point, Polygon, Position } from 'geojson'

import type { LngLat } from '@/registry/map/engine'

const EARTH_RADIUS = 6_371_008.8
const MAX_LATITUDE = 85

const toRadians = (deg: number) => (deg * Math.PI) / 180

const toDegrees = (rad: number) => (rad * 180) / Math.PI

const toMercator = (lat: number) => toDegrees(Math.log(Math.tan(Math.PI / 4 + toRadians(lat) / 2)))

const fromMercator = (y: number) => toDegrees(2 * Math.atan(Math.exp(toRadians(y))) - Math.PI / 2)

const clampLatitude = (lat: number) => Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, lat))

/** Great-circle distance in meters. */
export function distance([lngA, latA]: LngLat, [lngB, latB]: LngLat) {
  const a = toRadians(latA)
  const b = toRadians(latB)
  const half =
    Math.sin((b - a) / 2) ** 2 +
    Math.cos(a) * Math.cos(b) * Math.sin(toRadians(lngB - lngA) / 2) ** 2

  return 2 * EARTH_RADIUS * Math.asin(Math.min(1, Math.sqrt(half)))
}

/** Length of a path in meters. */
export function pathLength(path: LngLat[]) {
  return path.slice(1).reduce((total, at, index) => total + distance(path[index], at), 0)
}

/** Part of a path from its start to `progress`, from 0 to 1, measured by distance. */
export function slicePath(path: LngLat[], progress: number): LngLat[] {
  if (path.length < 2 || progress >= 1) return path

  let left = pathLength(path) * Math.max(0, progress)
  const slice: LngLat[] = [path[0]]

  for (let index = 1; index < path.length; index++) {
    const from = path[index - 1]
    const to = path[index]
    const length = distance(from, to)

    if (length >= left) {
      const share = length ? left / length : 0

      slice.push([from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share])

      return slice
    }

    slice.push(to)
    left -= length
  }

  return slice
}

/** Place on a path at `progress`, from 0 to 1, measured by distance. */
export function pointAlong(path: LngLat[], progress: number): LngLat {
  return slicePath(path, progress).at(-1) ?? [0, 0]
}

/**
 * Curved path between two places. `curvature` is the height of the curve relative to its length,
 * and a negative value bends it to the other side. It takes the short way across the antimeridian.
 */
export function arcPath(from: LngLat, to: LngLat, curvature = 0.2, steps = 64): LngLat[] {
  const turns = Math.round((to[0] - from[0]) / 360)
  const start = [from[0], toMercator(clampLatitude(from[1]))]
  const end = [to[0] - turns * 360, toMercator(clampLatitude(to[1]))]

  const control = [
    (start[0] + end[0]) / 2 - (end[1] - start[1]) * curvature * 2,
    (start[1] + end[1]) / 2 + (end[0] - start[0]) * curvature * 2,
  ]

  return Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps

    const bend = (axis: 0 | 1) =>
      (1 - t) ** 2 * start[axis] + 2 * (1 - t) * t * control[axis] + t ** 2 * end[axis]

    return [bend(0), clampLatitude(fromMercator(bend(1)))]
  })
}

/** Round area around a place. `radius` is in meters. */
export function circle([lng, lat]: LngLat, radius: number, steps = 64): FeatureCollection<Polygon> {
  const reach = toDegrees(radius / EARTH_RADIUS)
  const stretch = Math.cos(toRadians(clampLatitude(lat)))

  const ring = Array.from({ length: steps + 1 }, (_, index) => {
    const angle = ((index % steps) / steps) * 2 * Math.PI

    return [lng + (reach * Math.cos(angle)) / stretch, clampLatitude(lat + reach * Math.sin(angle))]
  })

  return {
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } },
    ],
  }
}

function isInside([lng, lat]: LngLat, rings: Position[][]) {
  let inside = false

  for (const ring of rings) {
    for (let index = 0, last = ring.length - 1; index < ring.length; last = index++) {
      const [lngA, latA] = ring[index]
      const [lngB, latB] = ring[last]
      const crosses = latA > lat !== latB > lat

      if (crosses && lng < ((lngB - lngA) * (lat - latA)) / (latB - latA) + lngA) inside = !inside
    }
  }

  return inside
}

function polygonsOf({ geometry }: Feature): Position[][][] {
  if (geometry?.type === 'Polygon') return [geometry.coordinates]

  return geometry?.type === 'MultiPolygon' ? geometry.coordinates : []
}

/**
 * Fills polygons with evenly spaced points that keep the id and properties of their feature.
 * `spacing` is in degrees. Use the `sphere` grid on a globe, so dots do not crowd near the poles.
 */
export function dotGrid(
  data: FeatureCollection,
  spacing: number,
  grid: 'mercator' | 'sphere' = 'mercator',
): FeatureCollection<Point> {
  const flat = grid === 'mercator'
  const dots: Feature<Point>[] = []

  for (const feature of data.features) {
    for (const rings of polygonsOf(feature)) {
      const lngs = rings[0].map(([lng]) => lng)
      const lats = rings[0].map(([, lat]) => clampLatitude(lat))
      const west = Math.min(...lngs)
      const east = Math.max(...lngs)
      const south = Math.min(...lats)
      const north = Math.max(...lats)

      const firstRow = Math.ceil((flat ? toMercator(south) : south) / spacing)
      const lastRow = Math.floor((flat ? toMercator(north) : north) / spacing)

      for (let row = firstRow; row <= lastRow; row++) {
        const lat = flat ? fromMercator(row * spacing) : row * spacing
        const columns = Math.round((360 * Math.cos(toRadians(lat))) / spacing)
        const step = flat ? spacing : 360 / Math.max(1, columns)

        for (let column = Math.ceil(west / step); column * step <= east; column++) {
          const coordinates: LngLat = [column * step, lat]

          if (!isInside(coordinates, rings)) continue

          dots.push({
            type: 'Feature',
            id: feature.id,
            properties: feature.properties,
            geometry: { type: 'Point', coordinates },
          })
        }
      }
    }
  }

  return { type: 'FeatureCollection', features: dots }
}
