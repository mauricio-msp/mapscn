'use client'

import type { Feature, FeatureCollection } from 'geojson'

import countries from '@/registry/data/countries.json'
import { Map } from '@/registry/map/map'
import { MapDots } from '@/registry/map/map-dots'

const OFFICES = ['Brazil', 'Portugal', 'India', 'Japan']

const styleFeature = ({ properties }: Feature) =>
  OFFICES.includes(properties?.name) ? { color: '--primary', radius: 3, opacity: 1 } : undefined

export default function DotsHighlight() {
  return (
    <div className="flex h-full flex-col">
      <Map
        label="Countries with an office"
        center={[10, 25]}
        zoom={0.8}
        blank
        className="min-h-0 flex-1"
      >
        <MapDots
          data={countries as FeatureCollection}
          spacing={2.5}
          radius={1.5}
          color="--muted-foreground"
          opacity={0.5}
          styleFeature={styleFeature}
        />
      </Map>

      <p className="border-t p-3 text-sm">Offices in {OFFICES.join(', ')}.</p>
    </div>
  )
}
