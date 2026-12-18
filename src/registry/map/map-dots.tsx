'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { useCallback, useMemo } from 'react'

import type { LayerEvents, MapInstance, PointStyle } from '@/registry/map/engine'
import { dotGrid } from '@/registry/map/geo'
import { useLayer, type ReadColor } from '@/registry/map/use-layer'

export interface MapDotsProps extends LayerEvents {
  /** Polygons to fill. Keep the same object between renders. */
  data: FeatureCollection
  /** Distance between dots, in degrees. */
  spacing?: number
  /** Use `sphere` on a globe, so dots do not crowd near the poles. */
  grid?: 'mercator' | 'sphere'
  /** CSS variable name or any CSS color. */
  color?: string
  /** Dot radius in pixels. */
  radius?: number
  opacity?: number
  /** Changes the dots of single features. Memoize it when there are many dots. */
  styleFeature?: (feature: Feature) => Partial<PointStyle> | undefined
}

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] }

const create = (map: MapInstance, events?: LayerEvents) =>
  map.addPoints(EMPTY, () => ({ color: '', radius: 0 }), events)

export function MapDots({
  data,
  spacing = 2,
  grid = 'mercator',
  color = '--muted-foreground',
  radius = 2,
  opacity = 1,
  styleFeature,
  onClick,
  onHover,
}: MapDotsProps) {
  const dots = useMemo(() => dotGrid(data, spacing, grid), [data, spacing, grid])

  const style = useCallback(
    (read: ReadColor) =>
      (feature: Feature): PointStyle => {
        const own = { color, radius, opacity, ...styleFeature?.(feature) }

        return { ...own, color: read(own.color) }
      },
    [color, radius, opacity, styleFeature],
  )

  useLayer<FeatureCollection, (feature: Feature) => PointStyle>({
    create,
    data: dots,
    style,
    onClick,
    onHover,
  })

  return null
}
