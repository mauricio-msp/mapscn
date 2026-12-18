'use client'

import { useState } from 'react'

import type { Viewport } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'

const START: Viewport = { center: [139.75, 35.68], zoom: 10 }

export default function MapControlled() {
  const [viewport, setViewport] = useState(START)

  return (
    <div className="flex h-full flex-col">
      <Map
        label="Tokyo"
        viewport={viewport}
        onViewportChange={setViewport}
        className="min-h-0 flex-1"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-sm tabular-nums">
        <p>
          {viewport.center[1].toFixed(3)}, {viewport.center[0].toFixed(3)} at zoom{' '}
          {viewport.zoom.toFixed(1)}
        </p>

        <button
          type="button"
          onClick={() => setViewport(START)}
          className="h-9 rounded-md border border-input px-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
        >
          Back to Tokyo
        </button>
      </div>
    </div>
  )
}
