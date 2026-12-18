'use client'

import type { FeatureCollection } from 'geojson'
import { useEffect } from 'react'

import { useMapContext } from '@/registry/map/context'
import { readToken } from '@/registry/map/token'

interface HeatLayerProps {
  /** Points with a `weight` property from 0 to 1. */
  data: FeatureCollection
  /** CSS variable names, from the lowest density to the highest. */
  colors: string[]
  radius?: number
}

/** Draws nothing in an engine without `addHeatmap`. */
export function HeatLayer({ data, colors, radius = 14 }: HeatLayerProps) {
  const { map, theme } = useMapContext()

  useEffect(() => {
    const layer = map?.addHeatmap?.(data, {
      colors: colors.map((color) => readToken(color)),
      radius,
      opacity: 0.85,
      weight: ({ properties }) => properties?.weight ?? 1,
    })

    return () => layer?.remove()
  }, [map, theme, data, colors, radius])

  return null
}
