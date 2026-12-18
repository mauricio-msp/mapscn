'use client'

import { useMemo, useState } from 'react'

import type { LngLat } from '@/registry/map/engine'
import { arcPath } from '@/registry/map/geo'
import { MapRoute, type MapRouteProps } from '@/registry/map/map-route'

export interface MapArcProps extends Omit<MapRouteProps, 'path'> {
  from: LngLat
  to: LngLat
  /** Height of the curve relative to its length. A negative value bends it to the other side. */
  curvature?: number
  /** Width in pixels while the pointer is over the arc. Only used with `onClick` or `onHover`. */
  hoverWidth?: number
}

export function MapArc({
  from: [fromLng, fromLat],
  to: [toLng, toLat],
  curvature = 0.2,
  width = 2,
  hoverWidth = width + 2,
  onClick,
  onHover,
  ...props
}: MapArcProps) {
  const [hovered, setHovered] = useState(false)
  const interactive = Boolean(onClick || onHover)

  const path = useMemo(
    () => arcPath([fromLng, fromLat], [toLng, toLat], curvature),
    [fromLng, fromLat, toLng, toLat, curvature],
  )

  const handleHover = (at: LngLat | null) => {
    setHovered(Boolean(at))
    onHover?.(at)
  }

  return (
    <MapRoute
      {...props}
      path={path}
      width={hovered ? hoverWidth : width}
      onClick={onClick}
      onHover={interactive ? handleHover : undefined}
    />
  )
}
