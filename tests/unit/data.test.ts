import type { MultiPolygon, Polygon } from 'geojson'
import { expect, test } from 'vitest'

import countries from '@/registry/data/countries.json'

test('cuts countries at the 180th meridian, so no area wraps around the world', () => {
  const broken = countries.features.filter(({ geometry }) => {
    const { type, coordinates } = geometry as Polygon | MultiPolygon
    const polygons = type === 'Polygon' ? [coordinates] : coordinates

    return polygons
      .flat()
      .some((ring) =>
        ring.some(([lng], index) => index > 0 && Math.abs(lng - ring[index - 1][0]) > 180),
      )
  })

  expect(broken.map(({ properties }) => properties.name)).toEqual([])
})
