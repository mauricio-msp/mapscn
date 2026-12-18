'use client'

import { useCallback } from 'react'

import type { LayerEvents, LineStyle, LngLat, MapInstance } from '@/registry/map/engine'
import { useLayer, type ReadColor } from '@/registry/map/use-layer'

export interface MapRouteProps {
  path: LngLat[]
  /** CSS variable name, such as `--primary`, or any CSS color. */
  color?: string
  /** Width in pixels. */
  width?: number
  opacity?: number
  /** Dash and gap length in pixels. */
  dash?: [number, number]
  /** Draws the route above the others, for example when it is selected. */
  front?: boolean
  /** Pointer only. Offer the same action in a button or in `MapList`. */
  onClick?: (at: LngLat) => void
  /** Pointer only. Receives `null` when the pointer leaves the line. */
  onHover?: (at: LngLat | null) => void
}

const create = (map: MapInstance, events?: LayerEvents) =>
  map.addLine([], { color: 'rgba(0, 0, 0, 0)', width: 1 }, events)

export function MapRoute({
  path,
  color = '--primary',
  width = 4,
  opacity = 1,
  dash,
  front,
  onClick,
  onHover,
}: MapRouteProps) {
  const [length, gap] = dash ?? []

  const style = useCallback(
    (read: ReadColor): LineStyle => ({
      color: read(color),
      width,
      opacity,
      dash: length === undefined || gap === undefined ? undefined : [length, gap],
    }),
    [color, width, opacity, length, gap],
  )

  useLayer({
    create,
    data: path,
    style,
    front,
    onClick: onClick && ((_, at) => onClick(at)),
    onHover: onHover && ((_, at) => onHover(at)),
  })

  return null
}
