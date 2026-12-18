import type { LngLat } from '@/registry/map/engine'

export interface Member {
  id: string
  label: string
  initials: string
  city: string
  at: LngLat
  timeZone: string
}

/** Sample data with invented people. */
export const members: Member[] = [
  {
    id: 'ines',
    label: 'Inês Prado',
    initials: 'IP',
    city: 'Recife',
    at: [-34.88, -8.05],
    timeZone: 'America/Recife',
  },
  {
    id: 'tomas',
    label: 'Tomás Rivera',
    initials: 'TR',
    city: 'Bogotá',
    at: [-74.07, 4.71],
    timeZone: 'America/Bogota',
  },
  {
    id: 'amara',
    label: 'Amara Nwosu',
    initials: 'AN',
    city: 'Accra',
    at: [-0.19, 5.6],
    timeZone: 'Africa/Accra',
  },
  {
    id: 'elsa',
    label: 'Elsa Lind',
    initials: 'EL',
    city: 'Gothenburg',
    at: [11.97, 57.71],
    timeZone: 'Europe/Stockholm',
  },
  {
    id: 'kavya',
    label: 'Kavya Rao',
    initials: 'KR',
    city: 'Chennai',
    at: [80.27, 13.08],
    timeZone: 'Asia/Kolkata',
  },
  {
    id: 'jun',
    label: 'Jun Mori',
    initials: 'JM',
    city: 'Sapporo',
    at: [141.35, 43.06],
    timeZone: 'Asia/Tokyo',
  },
  {
    id: 'aroha',
    label: 'Aroha King',
    initials: 'AK',
    city: 'Wellington',
    at: [174.78, -41.29],
    timeZone: 'Pacific/Auckland',
  },
]
