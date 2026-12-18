'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { useMapContext } from '@/registry/map/context'
import { prefersReducedMotion } from '@/registry/map/motion'

export interface MapSpinProps {
  /** Degrees per second. A negative value turns to the other side. */
  speed?: number
  /** Stops the rotation, for example while an item is selected. */
  paused?: boolean
  className?: string
}

/** Turns the map slowly, with a button to pause. It starts paused when the user prefers reduced motion. */
export function MapSpin({ speed = 4, paused = false, className }: MapSpinProps) {
  const { map, getContainer } = useMapContext()
  const [spinning, setSpinning] = useState(
    () => typeof window !== 'undefined' && !prefersReducedMotion(),
  )

  const active = spinning && !paused

  useEffect(() => {
    const container = getContainer()

    if (!map || !container || !active) return

    let frame = 0
    let last = performance.now()

    const turn = (now: number) => {
      const [lng, lat] = map.getViewport().center
      const next = lng + (speed * Math.min(now - last, 100)) / 1000

      last = now
      map.setViewport({ center: [next > 180 ? next - 360 : next < -180 ? next + 360 : next, lat] })
      frame = requestAnimationFrame(turn)
    }

    const stop = ({ target }: Event) => {
      if (!(target as Element).closest('[data-slot=map-spin]')) setSpinning(false)
    }

    frame = requestAnimationFrame(turn)
    container.addEventListener('pointerdown', stop)
    container.addEventListener('keydown', stop)

    return () => {
      cancelAnimationFrame(frame)
      container.removeEventListener('pointerdown', stop)
      container.removeEventListener('keydown', stop)
    }
  }, [map, active, speed, getContainer])

  if (!map) return null

  return (
    <button
      type="button"
      data-slot="map-spin"
      aria-disabled={paused}
      onClick={() => {
        if (!paused) setSpinning(!spinning)
      }}
      className={cn(
        'absolute top-3 left-3 z-10 flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground shadow-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-70',
        className,
      )}
    >
      {active ? (
        <>
          <Pause aria-hidden className="size-4" />
          Pause rotation
        </>
      ) : (
        <>
          <Play aria-hidden className="size-4" />
          Rotate
        </>
      )}
    </button>
  )
}
