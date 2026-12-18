'use client'

import { Bike, Check, Home, Pause, Play, Store } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { useDelivery } from '@/registry/blocks/delivery-tracker/use-delivery'
import delivery from '@/registry/data/delivery.json'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapMarker } from '@/registry/map/map-marker'
import { MapRoute } from '@/registry/map/map-route'
import { MarkerContent } from '@/registry/map/marker-content'
import { RouteMarker } from '@/registry/map/route-marker'
import { RouteProgress } from '@/registry/map/route-progress'

const path = delivery.path as LngLat[]

const STEPS = [
  { title: 'Order accepted', from: -1 },
  { title: 'Picked up at the store', from: 0 },
  { title: 'On the way', from: 0.01 },
  { title: 'Delivered', from: 1 },
]

const PIN =
  'grid size-9 place-items-center rounded-full border-2 border-background shadow-md [&_svg]:size-4'

export function DeliveryTracker() {
  const [live, setLive] = useState(true)
  const progress = useDelivery(live)

  const minutes = Math.ceil((delivery.seconds * (1 - progress)) / 60)
  const kilometers = ((delivery.meters * (1 - progress)) / 1000).toFixed(1)
  const current = STEPS.findLastIndex(({ from }) => progress >= from)

  return (
    <div className="flex h-full flex-col bg-background text-foreground md:flex-row">
      <Map label="Delivery route" center={[-9.14, 38.723]} zoom={12.6} className="min-h-0 flex-1">
        <MapRoute path={path} color="#3b82f6" width={5} opacity={0.3} />
        <RouteProgress color="#3b82f6" path={path} progress={progress} width={5} />

        <MapMarker at={path[0]} label="Store">
          <MarkerContent className={`${PIN} bg-secondary text-secondary-foreground`}>
            <Store aria-hidden />
          </MarkerContent>
        </MapMarker>

        <MapMarker at={path.at(-1)!} label="Your address">
          <MarkerContent className={`${PIN} bg-secondary text-secondary-foreground`}>
            <Home aria-hidden />
          </MarkerContent>
        </MapMarker>

        <RouteMarker path={path} progress={progress} label="Courier">
          <MarkerContent className={`${PIN} bg-primary text-primary-foreground`}>
            <Bike aria-hidden />
          </MarkerContent>
        </RouteMarker>

        <MapControls compass={false} />
      </Map>

      <aside className="shrink-0 overflow-y-auto border-t p-5 md:w-80 md:border-t-0 md:border-l">
        <h1 className="text-sm text-muted-foreground">Order 2041</h1>

        <p className="mt-1 text-3xl font-semibold tabular-nums">
          {progress < 1 ? `${minutes} min` : 'Delivered'}
        </p>

        {progress < 1 && <p className="text-sm">{kilometers} km to go</p>}

        <ol className="mt-5 space-y-3">
          {STEPS.map(({ title }, index) => (
            <li
              key={title}
              aria-current={index === current ? 'step' : undefined}
              data-done={index <= current}
              className="group flex items-center gap-3 text-sm text-muted-foreground aria-[current=step]:font-semibold data-[done=true]:text-foreground"
            >
              <span className="grid size-6 place-items-center rounded-full border-2 border-input group-data-[done=true]:border-primary group-data-[done=true]:bg-primary group-data-[done=true]:text-primary-foreground">
                {index <= current && <Check aria-hidden className="size-3.5" />}
              </span>
              {title}
              {index <= current && <span className="sr-only">(done)</span>}
            </li>
          ))}
        </ol>

        <Button variant="outline" onClick={() => setLive(!live)} className="mt-6">
          {live ? (
            <>
              <Pause aria-hidden />
              Pause live position
            </>
          ) : (
            <>
              <Play aria-hidden />
              Resume live position
            </>
          )}
        </Button>
      </aside>
    </div>
  )
}
