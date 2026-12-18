'use client'

import type { Feature, FeatureCollection, Position } from 'geojson'
import { useState } from 'react'

import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'

interface Zone {
  id: string
  color: string
  time: string
  at: LngLat
  ring: Position[]
}

const ZONES: Zone[] = [
  {
    id: 'Center',
    color: '#10b981',
    time: '15 min',
    at: [13.4, 52.518],
    ring: [
      [13.35, 52.535],
      [13.4, 52.545],
      [13.45, 52.535],
      [13.46, 52.505],
      [13.41, 52.492],
      [13.34, 52.5],
    ],
  },
  {
    id: 'North',
    color: '#3b82f6',
    time: '30 min',
    at: [13.4, 52.568],
    ring: [
      [13.35, 52.535],
      [13.4, 52.545],
      [13.45, 52.535],
      [13.51, 52.57],
      [13.41, 52.6],
      [13.29, 52.575],
    ],
  },
  {
    id: 'East',
    color: '#8b5cf6',
    time: '35 min',
    at: [13.51, 52.52],
    ring: [
      [13.45, 52.535],
      [13.51, 52.57],
      [13.58, 52.525],
      [13.54, 52.465],
      [13.46, 52.505],
    ],
  },
  {
    id: 'South',
    color: '#f97316',
    time: '40 min',
    at: [13.41, 52.463],
    ring: [
      [13.46, 52.505],
      [13.54, 52.465],
      [13.42, 52.43],
      [13.28, 52.458],
      [13.34, 52.5],
      [13.41, 52.492],
    ],
  },
  {
    id: 'West',
    color: '#ec4899',
    time: '35 min',
    at: [13.285, 52.518],
    ring: [
      [13.34, 52.5],
      [13.28, 52.458],
      [13.22, 52.515],
      [13.29, 52.575],
      [13.35, 52.535],
    ],
  },
]

const data: FeatureCollection = {
  type: 'FeatureCollection',
  features: ZONES.map(({ id, color, ring }) => ({
    type: 'Feature',
    id,
    properties: { id, color },
    geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] },
  })),
}

const items = ZONES.map(({ id, at, time }) => ({ id, label: id, at, description: time }))

const HOVER = { fillOpacity: 0.55 }

export default function GeoJSONZones() {
  const [selected, setSelected] = useState('Center')

  const styleFeature = ({ properties }: Feature) => ({
    fill: properties!.color,
    stroke: properties!.color,
    fillOpacity: properties!.id === selected ? 0.5 : 0.25,
    strokeWidth: properties!.id === selected ? 4 : 2,
  })

  return (
    <Map label="Delivery zones in Berlin" center={[13.4, 52.515]} zoom={10} className="h-full">
      <MapGeoJSON
        data={data}
        styleFeature={styleFeature}
        hoverStyle={HOVER}
        onClick={({ properties }) => setSelected(properties!.id)}
      />

      {ZONES.map(({ id, at, time }) => (
        <MapMarker key={id} at={at} label={`${id}, ${time}`} onClick={() => setSelected(id)}>
          <MarkerContent
            data-selected={id === selected}
            className="rounded-full bg-background px-2.5 py-1 text-xs font-medium whitespace-nowrap shadow-md data-[selected=true]:bg-foreground data-[selected=true]:text-background"
          >
            {time}
          </MarkerContent>
        </MapMarker>
      ))}

      <MapList
        label="Zones"
        items={items}
        selectedId={selected}
        onSelect={({ id }) => setSelected(id)}
      />
    </Map>
  )
}
