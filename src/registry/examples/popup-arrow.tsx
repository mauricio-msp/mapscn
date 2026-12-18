'use client'

import { Navigation, Zap } from 'lucide-react'
import { useState } from 'react'

import { buttonVariants } from '@/components/ui/button'
import type { LngLat } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapMarker } from '@/registry/map/map-marker'
import { MapPopup } from '@/registry/map/map-popup'
import { MarkerContent } from '@/registry/map/marker-content'

interface Station {
  name: string
  street: string
  at: LngLat
  power: string
  price: string
  plugs: boolean[]
}

const STATIONS: Station[] = [
  {
    name: 'Avenida',
    street: 'Avenida da Liberdade',
    at: [-9.1466, 38.7205],
    power: '150 kW',
    price: '€0.42',
    plugs: [true, true, false, true, false, false],
  },
  {
    name: 'Estrela',
    street: 'Calçada da Estrela',
    at: [-9.1605, 38.7139],
    power: '50 kW',
    price: '€0.35',
    plugs: [true, false],
  },
  {
    name: 'Madalena',
    street: 'Rua da Madalena',
    at: [-9.1362, 38.7098],
    power: '300 kW',
    price: '€0.55',
    plugs: [true, true, true, false],
  },
  {
    name: 'Graça',
    street: 'Largo da Graça',
    at: [-9.1308, 38.7168],
    power: '22 kW',
    price: '€0.28',
    plugs: [false, false, true],
  },
]

const freeOf = ({ plugs }: Station) => plugs.filter(Boolean).length

export default function PopupArrow() {
  const [selected, setSelected] = useState<Station | null>(STATIONS[0])
  const [touched, setTouched] = useState(false)

  const open = (station: Station) => {
    setSelected(station)
    setTouched(true)
  }

  return (
    <Map
      label="Charging stations in Lisbon"
      center={[-9.1466, 38.717]}
      zoom={13}
      className="h-full"
    >
      {STATIONS.map((station) => (
        <MapMarker
          key={station.name}
          at={station.at}
          label={`${station.name}, ${freeOf(station)} free`}
          onClick={() => open(station)}
        >
          <MarkerContent
            data-selected={station === selected}
            className="grid size-9 place-items-center rounded-full border-2 border-primary bg-background text-primary shadow-md data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground"
          >
            <Zap aria-hidden className="size-4" />
          </MarkerContent>
        </MapMarker>
      ))}

      {selected && (
        <MapPopup
          key={selected.name}
          at={selected.at}
          label={selected.name}
          arrow
          offset={22}
          autoFocus={touched}
          onClose={() => setSelected(null)}
          className="w-64 rounded-xl p-4 data-[closable=true]:pr-4"
        >
          <p className="text-base leading-tight font-semibold pr-8">{selected.name}</p>
          <p className="text-muted-foreground">{selected.street}</p>

          <div aria-hidden className="mt-4 flex gap-1">
            {selected.plugs
              .toSorted((a, b) => Number(b) - Number(a))
              .map((free, index) => (
                <span
                  key={index}
                  data-free={free}
                  className="h-1.5 flex-1 rounded-full bg-input data-[free=true]:bg-primary"
                />
              ))}
          </div>

          <p className="mt-1.5 text-xs text-muted-foreground">
            {freeOf(selected)} of {selected.plugs.length} plugs free
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 border-t pt-3">
            <div>
              <dt className="text-xs text-muted-foreground">Power</dt>
              <dd className="font-semibold tabular-nums">{selected.power}</dd>
            </div>

            <div>
              <dt className="text-xs text-muted-foreground">Price per kWh</dt>
              <dd className="font-semibold tabular-nums">{selected.price}</dd>
            </div>
          </dl>

          <a
            href={`https://www.openstreetmap.org/directions?to=${selected.at[1]},${selected.at[0]}`}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ className: 'mt-4 w-full' })}
          >
            <Navigation aria-hidden className="size-4" />
            Directions
          </a>
        </MapPopup>
      )}
    </Map>
  )
}
