import type { LngLat } from '@/registry/map/engine'

export interface StoreItem {
  id: string
  label: string
  address: string
  hours: string
  pickup: boolean
  at: LngLat
}

/** Sample data with invented stores. */
export const stores: StoreItem[] = [
  {
    id: 'baixa',
    label: 'Baixa',
    address: 'Downtown, near the river',
    hours: '9:00 to 20:00',
    pickup: true,
    at: [-9.137, 38.711],
  },
  {
    id: 'alvalade',
    label: 'Alvalade',
    address: 'Market square',
    hours: '8:00 to 19:00',
    pickup: true,
    at: [-9.144, 38.753],
  },
  {
    id: 'belem',
    label: 'Belém',
    address: 'Next to the gardens',
    hours: '10:00 to 18:00',
    pickup: false,
    at: [-9.206, 38.697],
  },
  {
    id: 'graca',
    label: 'Graça',
    address: 'Upper hill',
    hours: '9:00 to 19:00',
    pickup: false,
    at: [-9.13, 38.719],
  },
  {
    id: 'parque',
    label: 'Parque das Nações',
    address: 'East waterfront',
    hours: '10:00 to 22:00',
    pickup: true,
    at: [-9.095, 38.768],
  },
  {
    id: 'benfica',
    label: 'Benfica',
    address: 'Station road',
    hours: '8:00 to 20:00',
    pickup: true,
    at: [-9.2, 38.751],
  },
]
