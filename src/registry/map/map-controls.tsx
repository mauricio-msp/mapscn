'use client'

import { LoaderCircle, LocateFixed, Maximize, Minimize, Minus, Plus } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps } from 'react'

import { cn } from '@/lib/utils'
import { useMapContext } from '@/registry/map/context'
import type { LngLat } from '@/registry/map/engine'
import { useUserLocation } from '@/registry/map/use-user-location'

const MapUserLocation = lazy(() =>
  import('@/registry/map/map-user-location').then((module) => ({
    default: module.MapUserLocation,
  })),
)

export interface MapControlsProps extends Omit<ComponentProps<'div'>, 'children'> {
  zoom?: boolean
  /** Resets rotation and pitch. Hidden when the engine cannot rotate. */
  compass?: boolean
  /** Finds the user after a click, and follows them with a dot on the map. */
  locate?: boolean
  /** Hidden when the browser does not support it. */
  fullscreen?: boolean
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  onLocate?: (at: LngLat) => void
}

const LOCATE_ZOOM = 13
const NEARBY_ZOOM = 2

export function MapControls({
  zoom = true,
  compass = true,
  locate = false,
  fullscreen = false,
  position = 'top-right',
  onLocate,
  className,
  ...props
}: MapControlsProps) {
  const { map, getContainer } = useMapContext()

  const needleRef = useRef<SVGSVGElement>(null)
  const [expanded, setExpanded] = useState(false)

  const {
    position: user,
    locating,
    message,
    locate: findUser,
    clear,
  } = useUserLocation(({ at }) => {
    onLocate?.(at)

    const container = getContainer()

    if (!map || !container) return

    const [x, y] = map.project(at)
    const { zoom: current } = map.getViewport()

    const nearby =
      Math.abs(current - LOCATE_ZOOM) < NEARBY_ZOOM &&
      x > 0 &&
      y > 0 &&
      x < container.clientWidth &&
      y < container.clientHeight

    map.setViewport({ center: at, zoom: LOCATE_ZOOM }, { animate: nearby || 'fly' })
  })

  useEffect(() => {
    const camera = map?.camera3d

    if (!map || !camera || !compass) return

    const rotate = () =>
      needleRef.current?.style.setProperty('rotate', `${-camera.getBearing()}deg`)

    rotate()

    return map.onMove(rotate)
  }, [map, compass])

  useEffect(() => {
    const sync = () => setExpanded(document.fullscreenElement === getContainer())

    document.addEventListener('fullscreenchange', sync)

    return () => document.removeEventListener('fullscreenchange', sync)
  }, [getContainer])

  if (!map) return null

  const zoomBy = (step: number) =>
    map.setViewport({ zoom: map.getViewport().zoom + step }, { animate: true })

  const toggleFullscreen = () =>
    void (expanded ? document.exitFullscreen() : getContainer()?.requestFullscreen())

  return (
    <>
      <div
        {...props}
        data-slot="map-controls"
        data-position={position}
        className={cn(
          'absolute z-10 flex flex-col items-end gap-2',
          'data-[position^=bottom]:bottom-10 data-[position^=top]:top-3',
          'data-[position$=left]:left-3 data-[position$=left]:items-start data-[position$=right]:right-3',
          className,
        )}
      >
        {zoom && (
          <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-background shadow-sm *:border-0 *:shadow-none *:not-first:rounded-t-none *:not-last:rounded-b-none">
            <ControlButton aria-label="Zoom in" onClick={() => zoomBy(1)}>
              <Plus aria-hidden />
            </ControlButton>

            <ControlButton aria-label="Zoom out" onClick={() => zoomBy(-1)}>
              <Minus aria-hidden />
            </ControlButton>
          </div>
        )}

        {compass && map.camera3d && (
          <ControlButton aria-label="Reset rotation and tilt" onClick={() => map.camera3d?.reset()}>
            <svg ref={needleRef} viewBox="0 0 16 16" aria-hidden>
              <path d="M8 1 10.5 8h-5z" className="fill-destructive" />
              <path d="M8 15 5.5 8h5z" className="fill-muted-foreground" />
            </svg>
          </ControlButton>
        )}

        {locate && (
          <ControlButton
            aria-label="Find my location"
            aria-disabled={locating}
            data-located={Boolean(user)}
            onClick={findUser}
          >
            {locating ? (
              <LoaderCircle aria-hidden className="animate-spin motion-reduce:animate-none" />
            ) : (
              <LocateFixed
                aria-hidden
                className="transition-[scale,opacity] duration-300 motion-reduce:transition-none starting:scale-50 starting:opacity-0"
              />
            )}
          </ControlButton>
        )}

        {fullscreen && document.fullscreenEnabled && (
          <ControlButton
            aria-label={expanded ? 'Exit full screen' : 'Enter full screen'}
            onClick={toggleFullscreen}
          >
            {expanded ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
          </ControlButton>
        )}

        <output
          data-empty={!message}
          className="max-w-52 rounded-lg bg-background px-2 py-1 text-xs text-foreground shadow-sm data-[empty=true]:sr-only data-[empty=false]:transition-opacity data-[empty=false]:duration-300 data-[empty=false]:starting:opacity-0 motion-reduce:transition-none"
        >
          {message}
        </output>
      </div>

      {user && (
        <Suspense>
          <MapUserLocation position={user} onHide={clear} />
        </Suspense>
      )}
    </>
  )
}

function ControlButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'grid size-9 cursor-pointer place-items-center rounded-lg border border-border bg-background text-foreground shadow-sm outline-none',
        'transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-disabled:cursor-progress data-[located=true]:text-primary',
        '[&_svg]:size-4 [&_svg]:transition-[scale] active:[&_svg]:scale-85 motion-reduce:[&_svg]:transition-none',
        className,
      )}
    />
  )
}
