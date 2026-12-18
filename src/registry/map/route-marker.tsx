'use client'

import { useMemo } from 'react'

import type { LngLat } from '@/registry/map/engine'
import { pointAlong } from '@/registry/map/geo'
import { MapMarker, type MapMarkerProps } from '@/registry/map/map-marker'

type WithoutPlace<Props> = Props extends unknown ? Omit<Props, 'at'> : never

export type RouteMarkerProps = WithoutPlace<MapMarkerProps> & {
  path: LngLat[]
  /** Place on the route, from 0 to 1, measured by distance. */
  progress: number
}

export function RouteMarker({ path, progress, ...props }: RouteMarkerProps) {
  const at = useMemo(() => pointAlong(path, progress), [path, progress])

  return <MapMarker {...props} at={at} />
}
