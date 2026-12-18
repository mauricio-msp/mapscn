'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { useState } from 'react'

import countries from '@/registry/data/countries.json'
import { Map } from '@/registry/map/map'
import { MapGeoJSON } from '@/registry/map/map-geojson'
import { MapList } from '@/registry/map/map-list'

const NORDICS = ['Denmark', 'Finland', 'Iceland', 'Norway', 'Sweden']

const data = {
  type: 'FeatureCollection',
  features: countries.features.filter(({ properties }) => NORDICS.includes(properties.name)),
} as FeatureCollection

const ITEMS = [
  { id: 'Denmark', label: 'Denmark', at: [9.5, 56] as [number, number] },
  { id: 'Finland', label: 'Finland', at: [26, 64] as [number, number] },
  { id: 'Iceland', label: 'Iceland', at: [-18.6, 65] as [number, number] },
  { id: 'Norway', label: 'Norway', at: [9, 61.5] as [number, number] },
  { id: 'Sweden', label: 'Sweden', at: [15, 62] as [number, number] },
]

const COLORS: Record<string, string> = {
  Denmark: '#f43f5e',
  Finland: '#0ea5e9',
  Iceland: '#8b5cf6',
  Norway: '#f97316',
  Sweden: '#eab308',
}

const HOVER = { fillOpacity: 0.5 }

export default function GeoJSONOverlay() {
  const [selected, setSelected] = useState('Sweden')

  const styleFeature = ({ properties }: Feature) => ({
    fill: COLORS[properties!.name],
    stroke: COLORS[properties!.name],
    fillOpacity: properties!.name === selected ? 0.6 : 0.25,
    strokeWidth: properties!.name === selected ? 3 : 1.5,
  })

  return (
    <Map label="Nordic countries" center={[10, 63]} zoom={2.6} className="h-full">
      <MapGeoJSON
        data={data}
        styleFeature={styleFeature}
        hoverStyle={HOVER}
        onClick={({ properties }) => setSelected(properties?.name)}
      />

      <MapList
        label="Countries"
        items={ITEMS}
        selectedId={selected}
        onSelect={({ id }) => setSelected(id)}
      />
    </Map>
  )
}
