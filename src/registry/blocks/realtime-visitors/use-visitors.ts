import { useEffect, useState } from 'react'

import type { LngLat } from '@/registry/map/engine'

export interface City {
  id: string
  label: string
  at: LngLat
  visitors: number
}

const CITIES: City[] = [
  { id: 'sao', label: 'São Paulo', at: [-46.63, -23.55], visitors: 64 },
  { id: 'lis', label: 'Lisbon', at: [-9.14, 38.72], visitors: 41 },
  { id: 'nyc', label: 'New York', at: [-74.0, 40.71], visitors: 58 },
  { id: 'lag', label: 'Lagos', at: [3.38, 6.52], visitors: 33 },
  { id: 'ber', label: 'Berlin', at: [13.4, 52.52], visitors: 37 },
  { id: 'blr', label: 'Bengaluru', at: [77.59, 12.97], visitors: 52 },
  { id: 'tyo', label: 'Tokyo', at: [139.69, 35.68], visitors: 29 },
  { id: 'syd', label: 'Sydney', at: [151.21, -33.87], visitors: 18 },
]

/** Simulates a live feed. Replace the interval with your socket or polling. */
export function useVisitors(live: boolean) {
  const [cities, setCities] = useState(CITIES)

  useEffect(() => {
    if (!live) return

    const timer = setInterval(() => {
      setCities((current) =>
        current.map((city) => ({
          ...city,
          visitors: Math.max(1, city.visitors + Math.round(Math.random() * 8 - 4)),
        })),
      )
    }, 3000)

    return () => clearInterval(timer)
  }, [live])

  return cities
}
