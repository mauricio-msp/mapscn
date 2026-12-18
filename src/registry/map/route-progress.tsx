'use client'

import { useMemo } from 'react'

import { slicePath } from '@/registry/map/geo'
import { MapRoute, type MapRouteProps } from '@/registry/map/map-route'

export interface RouteProgressProps extends MapRouteProps {
  /** Share of the route already traveled, from 0 to 1, measured by distance. */
  progress: number
}

/** Render it after the `MapRoute` it covers. */
export function RouteProgress({ path, progress, ...props }: RouteProgressProps) {
  const traveled = useMemo(() => slicePath(path, progress), [path, progress])

  return <MapRoute {...props} path={traveled} />
}
