import type { LngLat } from '@/registry/map/engine'

export interface CountryVisits {
  id: string
  label: string
  at: LngLat
  visits: number
  change: number
}

/** Sample data. Replace it with the answer of your analytics service. */
export const countries: CountryVisits[] = [
  { id: 'us', label: 'United States', at: [-98.5, 39.8], visits: 18240, change: 4.1 },
  { id: 'br', label: 'Brazil', at: [-51.9, -10.8], visits: 12910, change: 11.6 },
  { id: 'de', label: 'Germany', at: [10.4, 51.1], visits: 8730, change: -2.3 },
  { id: 'in', label: 'India', at: [78.9, 21.6], visits: 8105, change: 9.4 },
  { id: 'pt', label: 'Portugal', at: [-8.2, 39.6], visits: 5420, change: 6.8 },
  { id: 'jp', label: 'Japan', at: [138.2, 36.4], visits: 4115, change: -1.2 },
  { id: 'au', label: 'Australia', at: [134.4, -25.6], visits: 2980, change: 0.7 },
  { id: 'za', label: 'South Africa', at: [24.7, -29.1], visits: 1890, change: 14.2 },
]

export const pages = [
  { label: '/pricing', visits: 21480 },
  { label: '/docs', visits: 17320 },
  { label: '/', visits: 14905 },
  { label: '/blog/release-4', visits: 5210 },
  { label: '/contact', visits: 3475 },
]

export const devices = [
  { label: 'Phone', visits: 36200 },
  { label: 'Computer', visits: 22940 },
  { label: 'Tablet', visits: 3250 },
]
