import type { FeatureCollection, Position } from 'geojson'
import { describe, expect, test } from 'vitest'

import type { LngLat } from '@/registry/map/engine'
import {
  arcPath,
  circle,
  distance,
  dotGrid,
  pathLength,
  pointAlong,
  slicePath,
} from '@/registry/map/geo'

const path: LngLat[] = [
  [0, 0],
  [1, 0],
  [1, 3],
]

const polygon = (...rings: Position[][]): FeatureCollection => ({
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: 'shape',
      properties: { name: 'Shape' },
      geometry: { type: 'Polygon', coordinates: rings },
    },
  ],
})

const box = (west: number, south: number, east: number, north: number): Position[] => [
  [west, south],
  [east, south],
  [east, north],
  [west, north],
  [west, south],
]

describe('distance', () => {
  test('matches a known distance', () => {
    expect(distance([-0.1278, 51.5074], [2.3522, 48.8566]) / 1000).toBeCloseTo(343.6, 0)
  })

  test('crosses the antimeridian the short way', () => {
    expect(distance([179, 0], [-179, 0])).toBeCloseTo(distance([0, 0], [2, 0]), 3)
  })
})

describe('slicePath', () => {
  test('measures progress by distance, not by point count', () => {
    const [lng, lat] = pointAlong(path, 0.5)

    expect(lng).toBeCloseTo(1, 6)
    expect(lat).toBeCloseTo(1, 3)
  })

  test('keeps the points already passed', () => {
    expect(slicePath(path, 0.5).slice(0, 2)).toEqual([path[0], path[1]])
    expect(pathLength(slicePath(path, 0.3)) / pathLength(path)).toBeCloseTo(0.3, 6)
  })

  test('handles the ends, values out of range and short paths', () => {
    expect(pointAlong(path, 0)).toEqual(path[0])
    expect(pointAlong(path, -1)).toEqual(path[0])
    expect(pointAlong(path, 1)).toEqual(path[2])
    expect(pointAlong(path, 2)).toEqual(path[2])
    expect(slicePath([[5, 5]], 0.5)).toEqual([[5, 5]])
    expect(slicePath([], 0.5)).toEqual([])
  })

  test('survives repeated points', () => {
    const still: LngLat[] = [
      [2, 2],
      [2, 2],
    ]

    expect(pointAlong(still, 0.5)).toEqual([2, 2])
  })
})

describe('arcPath', () => {
  test('starts and ends at the given places', () => {
    const arc = arcPath([-38.5, -3.7], [-9.1, 38.7])

    expect(arc).toHaveLength(65)
    expect(arc[0][0]).toBeCloseTo(-38.5, 6)
    expect(arc[0][1]).toBeCloseTo(-3.7, 6)
    expect(arc[64][0]).toBeCloseTo(-9.1, 6)
    expect(arc[64][1]).toBeCloseTo(38.7, 6)
  })

  test('bends by the curvature and to both sides', () => {
    const middle = (curvature: number) => arcPath([0, 0], [10, 0], curvature, 2)[1]

    expect(middle(0)[1]).toBeCloseTo(0, 6)
    expect(middle(0.2)[1]).toBeCloseTo(2, 1)
    expect(middle(-0.2)[1]).toBeCloseTo(-2, 1)
  })

  test('takes the short way across the antimeridian', () => {
    expect(arcPath([170, 0], [-170, 0], 0).at(-1)![0]).toBeCloseTo(190, 6)
    expect(arcPath([-170, 0], [170, 0], 0).at(-1)![0]).toBeCloseTo(-190, 6)
  })

  test('stays inside the mercator limits', () => {
    const lats = arcPath([0, 84], [120, 84], 1).map(([, lat]) => lat)

    expect(Math.max(...lats)).toBeLessThanOrEqual(85)
  })
})

describe('dotGrid', () => {
  const inside = (data: FeatureCollection, ...args: [number, 'mercator' | 'sphere']) =>
    dotGrid(data, ...args).features.map(({ geometry }) => geometry.coordinates)

  test.each(['mercator', 'sphere'] as const)('fills only the polygon on the %s grid', (grid) => {
    const dots = inside(polygon(box(0.5, 0.5, 10.5, 10.5)), 1, grid)

    expect(dots.length).toBeGreaterThan(90)
    expect(dots.length).toBeLessThan(105)

    for (const [lng, lat] of dots) {
      expect(lng).toBeGreaterThan(0.5)
      expect(lng).toBeLessThan(10.5)
      expect(lat).toBeGreaterThan(0.5)
      expect(lat).toBeLessThan(10.5)
    }
  })

  test('leaves holes empty', () => {
    const dots = inside(polygon(box(0.5, 0.5, 10.5, 10.5), box(3.5, 3.5, 7.5, 7.5)), 1, 'mercator')

    expect(dots.some(([lng, lat]) => lng > 3.5 && lng < 7.5 && lat > 3.5 && lat < 7.5)).toBe(false)
  })

  test('puts fewer dots near the poles on the sphere grid', () => {
    const equator = inside(polygon(box(0, 0, 60, 5)), 1, 'sphere')
    const north = inside(polygon(box(0, 70, 60, 75)), 1, 'sphere')

    expect(north.length).toBeLessThan(equator.length / 2)
  })

  test('keeps the id and properties, and ignores other geometries', () => {
    const data = polygon(box(0.5, 0.5, 2.5, 2.5))
    data.features.push({
      type: 'Feature',
      properties: {},
      geometry: { type: 'Point', coordinates: [50, 50] },
    })

    const { features } = dotGrid(data, 1)

    expect(features).toHaveLength(4)
    expect(features[0].id).toBe('shape')
    expect(features[0].properties).toEqual({ name: 'Shape' })
  })
})

test('draws a closed circle with the same distance on every side', () => {
  const center: LngLat = [-38.5, -3.7]
  const [ring] = circle(center, 500).features[0].geometry.coordinates

  expect(ring[0]).toEqual(ring.at(-1))
  ring.forEach((at) => expect(distance(center, at as LngLat)).toBeCloseTo(500, -1))
})
