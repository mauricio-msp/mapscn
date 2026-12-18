'use client'

import {
  Check,
  Copy,
  EyeOff,
  Gauge,
  LocateFixed,
  MapPin,
  Mountain,
  Sunrise,
  Sunset,
  Target,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react'

import { cn } from '@/lib/utils'
import type { LayerEvents, LngLat, MapInstance, ShapeStyle } from '@/registry/map/engine'
import { circle } from '@/registry/map/geo'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'
import { MarkerPopup } from '@/registry/map/marker-popup'
import { MarkerTooltip } from '@/registry/map/marker-tooltip'
import { nextSunEvent } from '@/registry/map/sun'
import { useLayer, type ReadColor } from '@/registry/map/use-layer'
import type { UserPosition } from '@/registry/map/use-user-location'

export interface MapUserLocationProps {
  position: UserPosition
  /** Adds a button to the popup. Stop rendering the dot when it runs. */
  onHide?: () => void
  /** Extra content at the end of the popup, such as an address from your own service. */
  children?: ReactNode
}

const MOVING = 0.5
const COPIED_DURATION = 2000
const DIRECTIONS = [
  'north',
  'northeast',
  'east',
  'southeast',
  'south',
  'southwest',
  'west',
  'northwest',
]

const create = (map: MapInstance, events?: LayerEvents) =>
  map.addShapes(
    circle([0, 0], 0),
    () => ({ fill: '', fillOpacity: 0, stroke: '', strokeWidth: 0 }),
    events,
  )

const accuracyStyle = (read: ReadColor) => (): ShapeStyle => ({
  fill: read('--primary'),
  fillOpacity: 0.12,
  stroke: read('--primary'),
  strokeWidth: 1,
})

const formatTime = (time: number) =>
  new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(time)

const formatDegrees = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(5)}° ${value < 0 ? negative : positive}`

const formatPlace = ([lng, lat]: LngLat) =>
  `${formatDegrees(lat, 'N', 'S')}, ${formatDegrees(lng, 'E', 'W')}`

const formatLength = (meters: number) =>
  meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`

function formatMotion(speed: number, heading: number | null) {
  const pace = `${Math.round(speed * 3.6)} km/h`

  if (heading === null || Number.isNaN(heading)) return pace

  return `${pace}, ${DIRECTIONS[Math.round(heading / 45) % 8]}`
}

/** Pulsing dot for the position of the user, with its accuracy and a popup of details. */
export function MapUserLocation({ position, onHide, children }: MapUserLocationProps) {
  const { at, accuracy, altitude, speed, heading, updatedAt } = position
  const [lng, lat] = at

  const area = useMemo(() => circle([lng, lat], accuracy), [lng, lat, accuracy])
  const sun = useMemo(() => nextSunEvent([lng, lat], updatedAt), [lng, lat, updatedAt])

  useLayer({ create, data: area, style: accuracyStyle })

  return (
    <MapMarker at={at} label="Your location">
      <MarkerContent className="relative grid size-6 place-items-center transition-[scale,opacity] duration-500 ease-out motion-reduce:transition-none starting:scale-0 starting:opacity-0">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/60 [animation-duration:2.4s] motion-reduce:hidden" />
        <span className="relative size-4.5 rounded-full border-[3px] border-white bg-primary shadow-md ring-1 ring-black/15" />
      </MarkerContent>

      <MarkerTooltip>You are here</MarkerTooltip>

      <MarkerPopup className="w-72 max-w-72 overflow-hidden p-0 data-[closable=true]:pr-0">
        <div className="flex items-center gap-3 border-b border-border bg-primary/10 p-3 pr-10">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <LocateFixed aria-hidden className="size-4.5" />
          </span>

          <div>
            <p className="font-semibold">You are here</p>
            <p className="text-xs">Updated at {formatTime(updatedAt)}</p>
          </div>
        </div>

        <dl className="grid gap-2.5 p-3">
          <Detail Icon={MapPin} term="Position">
            {formatPlace(at)}
          </Detail>

          <Detail Icon={Target} term="Accuracy">
            Within {formatLength(accuracy)}
          </Detail>

          {altitude !== null && (
            <Detail Icon={Mountain} term="Altitude">
              {formatLength(altitude)}
            </Detail>
          )}

          {speed !== null && speed > MOVING && (
            <Detail Icon={Gauge} term="Moving">
              {formatMotion(speed, heading)}
            </Detail>
          )}

          {sun && (
            <Detail
              Icon={sun.kind === 'sunset' ? Sunset : Sunrise}
              term={sun.kind === 'sunset' ? 'Sunset' : 'Sunrise'}
            >
              {formatTime(sun.time)}
            </Detail>
          )}
        </dl>

        {children && <div className="border-t border-border p-3">{children}</div>}

        <div className="flex gap-2 border-t border-border p-2">
          <CopyPlace at={at} />

          {onHide && (
            <PopupAction onClick={onHide}>
              <EyeOff aria-hidden />
              Hide
            </PopupAction>
          )}
        </div>
      </MarkerPopup>
    </MapMarker>
  )
}

function Detail({ Icon, term, children }: { Icon: LucideIcon; term: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <dt className="flex w-20 shrink-0 items-center gap-2 text-muted-foreground">
        <Icon aria-hidden className="size-4 shrink-0" />
        {term}
      </dt>

      <dd className="ml-auto text-right tabular-nums">{children}</dd>
    </div>
  )
}

function CopyPlace({ at: [lng, lat] }: { at: LngLat }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return

    const reset = setTimeout(() => setCopied(false), COPIED_DURATION)

    return () => clearTimeout(reset)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${lat.toFixed(6)}, ${lng.toFixed(6)}`)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <PopupAction onClick={() => void copy()}>
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy position'}</span>
    </PopupAction>
  )
}

function PopupAction({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'flex h-8 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-secondary px-3 text-xs font-medium text-secondary-foreground outline-none',
        'transition-colors hover:bg-secondary/70 focus-visible:ring-3 focus-visible:ring-ring [&_svg]:size-3.5',
        className,
      )}
    />
  )
}
