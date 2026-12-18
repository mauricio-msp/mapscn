'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { TrendingUp } from 'lucide-react'

import world from '@/registry/data/countries.json'
import { Map } from '@/registry/map/map'
import { MapDots } from '@/registry/map/map-dots'

/** Sample data. Replace it with your own. */
const ACTIVE = [
  { name: 'Brazil', orders: 1240 },
  { name: 'Mexico', orders: 860 },
  { name: 'Spain', orders: 715 },
  { name: 'India', orders: 540 },
]

const names = ACTIVE.map(({ name }) => name)
const number = new Intl.NumberFormat('en')
const total = ACTIVE.reduce((sum, { orders }) => sum + orders, 0)

const styleFeature = ({ properties }: Feature) =>
  names.includes(properties?.name) ? { color: '--primary', opacity: 1, radius: 1.8 } : undefined

export function AnalyticsCard() {
  return (
    <div className="grid h-full place-items-center overflow-y-auto bg-background p-4 text-foreground">
      <article className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
        <header className="p-5">
          <h1 className="text-sm text-muted-foreground">International orders this week</h1>
          <p className="mt-1 text-4xl font-semibold tabular-nums">{number.format(total)}</p>

          <p className="mt-2 flex items-center gap-1.5 text-sm">
            <TrendingUp aria-hidden className="size-4 text-primary" />
            12% more than last week
          </p>
        </header>

        <Map
          label="Countries with orders"
          center={[5, 20]}
          zoom={-0.1}
          blank
          interactive={false}
          className="h-52"
        >
          <MapDots
            data={world as FeatureCollection}
            spacing={4}
            radius={1.3}
            opacity={0.45}
            styleFeature={styleFeature}
          />
        </Map>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 border-t p-5 text-sm">
          {ACTIVE.map(({ name, orders }) => (
            <div key={name} className="flex justify-between gap-3">
              <dt>{name}</dt>
              <dd className="font-medium tabular-nums">{number.format(orders)}</dd>
            </div>
          ))}
        </dl>
      </article>
    </div>
  )
}
