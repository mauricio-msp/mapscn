'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { useState } from 'react'

import countries from '@/registry/data/countries.json'
import { Map } from '@/registry/map/map'
import { MapGeoJSON } from '@/registry/map/map-geojson'

const data = countries as FeatureCollection

const ORDERS: Record<string, number> = {
  'United States of America': 9200,
  Brazil: 7400,
  Germany: 5100,
  India: 4800,
  Japan: 3900,
  Canada: 3300,
  France: 3100,
  Australia: 2600,
  Mexico: 2200,
  Spain: 1900,
  Argentina: 1500,
  'South Africa': 1200,
  Indonesia: 1100,
  Nigeria: 800,
  Egypt: 600,
  Chile: 500,
  Kenya: 300,
}

const STEPS = [
  { from: 1, color: '#fbbf24', swatch: 'size-3 rounded-sm bg-[#fbbf24]' },
  { from: 1500, color: '#f97316', swatch: 'size-3 rounded-sm bg-[#f97316]' },
  { from: 3000, color: '#db2777', swatch: 'size-3 rounded-sm bg-[#db2777]' },
  { from: 5000, color: '#7e22ce', swatch: 'size-3 rounded-sm bg-[#7e22ce]' },
]

const HOVER = { fillOpacity: 0.7, stroke: '--foreground', strokeWidth: 1.5 }

const styleFeature = ({ properties }: Feature) => {
  const orders = ORDERS[properties!.name] ?? 0

  return { fill: STEPS.findLast(({ from }) => orders >= from)?.color ?? '--input' }
}

export default function GeoJSONChoropleth() {
  const [country, setCountry] = useState('Brazil')

  return (
    <Map label="Orders by country" center={[10, 18]} zoom={0.5} blank className="h-full">
      <MapGeoJSON
        data={data}
        fillOpacity={1}
        stroke="--background"
        strokeWidth={0.75}
        styleFeature={styleFeature}
        hoverStyle={HOVER}
        onHover={(feature) => feature && setCountry(feature.properties!.name)}
        onClick={({ properties }) => setCountry(properties!.name)}
      />

      <div className="absolute top-3 left-3 z-10 rounded-lg border bg-background px-3 py-2 text-sm shadow-sm">
        <p className="font-medium">{country}</p>

        <p className="text-muted-foreground tabular-nums">
          {ORDERS[country] ? `${ORDERS[country].toLocaleString('en')} orders` : 'No orders'}
        </p>
      </div>

      <ul className="absolute bottom-3 left-3 z-10 flex flex-wrap gap-x-3 gap-y-1 rounded-lg border bg-background px-3 py-2 text-xs shadow-sm">
        {STEPS.map(({ from, swatch }) => (
          <li key={from} className="flex items-center gap-1.5 tabular-nums">
            <span className={swatch} />
            {from.toLocaleString('en')}+
          </li>
        ))}
      </ul>
    </Map>
  )
}
