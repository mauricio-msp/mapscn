'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { useCallback, useState } from 'react'

import type { LayerEvents, MapInstance, ShapeStyle } from '@/registry/map/engine'
import { useLayer, type ReadColor } from '@/registry/map/use-layer'

export interface MapGeoJSONProps extends LayerEvents {
  /** Polygons and multipolygons. Keep the same object between renders. */
  data: FeatureCollection
  /** CSS variable name or any CSS color, as in every other color here. */
  fill?: string
  fillOpacity?: number
  stroke?: string
  strokeWidth?: number
  /** Changes the style of single features. Memoize it when the collection is large. */
  styleFeature?: (feature: Feature) => Partial<ShapeStyle> | undefined
  /** Style of the feature under the pointer. Define it outside of the component. */
  hoverStyle?: Partial<ShapeStyle>
}

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] }

const create = (map: MapInstance, events?: LayerEvents) =>
  map.addShapes(EMPTY, () => ({ fill: '', fillOpacity: 0, stroke: '', strokeWidth: 0 }), events)

export function MapGeoJSON({
  data,
  fill = '--primary',
  fillOpacity = 0.2,
  stroke = '--primary',
  strokeWidth = 1.5,
  styleFeature,
  hoverStyle,
  onClick,
  onHover,
}: MapGeoJSONProps) {
  const [hovered, setHovered] = useState<Feature | null>(null)

  const style = useCallback(
    (read: ReadColor) =>
      (feature: Feature): ShapeStyle => {
        const own = {
          fill,
          fillOpacity,
          stroke,
          strokeWidth,
          ...styleFeature?.(feature),
          ...(feature === hovered && hoverStyle),
        }

        return { ...own, fill: read(own.fill), stroke: read(own.stroke) }
      },
    [fill, fillOpacity, stroke, strokeWidth, styleFeature, hovered, hoverStyle],
  )

  const handleHover: LayerEvents['onHover'] = (feature, at) => {
    if (hoverStyle) setHovered(feature)

    onHover?.(feature, at)
  }

  useLayer({
    create,
    data,
    style,
    onClick,
    onHover: hoverStyle || onHover ? handleHover : undefined,
  })

  return null
}
