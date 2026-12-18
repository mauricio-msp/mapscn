'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { Button } from '@/components/ui/button'
import type { LngLat } from '@/registry/map/engine'
import { arcPath } from '@/registry/map/geo'
import { Map } from '@/registry/map/map'
import { MapRoute } from '@/registry/map/map-route'
import { MarkerContent } from '@/registry/map/marker-content'
import { prefersReducedMotion } from '@/registry/map/motion'
import { RouteMarker } from '@/registry/map/route-marker'
import { RouteProgress } from '@/registry/map/route-progress'

const FRANKFURT: LngLat = [8.57, 50.03]

const FLIGHTS: { id: string; path: LngLat[]; color: string; delay: number }[] = [
  { id: 'Dubai', path: arcPath(FRANKFURT, [55.36, 25.25]), color: '#f97316', delay: 0 },
  { id: 'Lagos', path: arcPath(FRANKFURT, [3.32, 6.58]), color: '#22c55e', delay: 0.3 },
  { id: 'Boston', path: arcPath(FRANKFURT, [-71.01, 42.36]), color: '#3b82f6', delay: 0.55 },
  { id: 'Nairobi', path: arcPath(FRANKFURT, [36.93, -1.32]), color: '#d946ef', delay: 0.8 },
]

const DURATION = 9000

const subscribe = () => () => {}

export default function ArcAnimated() {
  const [time, setTime] = useState(0.35)
  const [choice, setChoice] = useState<boolean>()
  const still = useSyncExternalStore(subscribe, prefersReducedMotion, () => false)
  const playing = choice ?? !still

  useEffect(() => {
    if (!playing) return

    let last = performance.now()

    let frame = requestAnimationFrame(function step(now) {
      const elapsed = Math.max(0, Math.min(now - last, 100))

      last = now
      setTime((current) => (current + elapsed / DURATION) % 1)
      frame = requestAnimationFrame(step)
    })

    return () => cancelAnimationFrame(frame)
  }, [playing])

  return (
    <Map label="Flights in the air" center={[0, 27]} zoom={1.7} className="h-full">
      {FLIGHTS.map(({ id, path, color }) => (
        <MapRoute key={id} path={path} color={color} width={2} opacity={0.35} />
      ))}

      {FLIGHTS.map(({ id, path, color, delay }) => (
        <RouteProgress
          key={id}
          path={path}
          progress={(time + delay) % 1}
          color={color}
          width={3.5}
        />
      ))}

      {FLIGHTS.map(({ id, path, delay }) => (
        <RouteMarker key={id} path={path} progress={(time + delay) % 1} label={`Flight to ${id}`}>
          <MarkerContent className="size-3.5 rounded-full border-[3px] border-white bg-neutral-900 shadow-md" />
        </RouteMarker>
      ))}

      <Button
        variant="outline"
        onClick={() => setChoice(!playing)}
        className="absolute top-3 left-3 z-10 bg-background dark:bg-background"
      >
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        {playing ? 'Pause' : 'Play'}
      </Button>
    </Map>
  )
}
