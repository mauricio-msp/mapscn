import type { LngLat } from '@/registry/map/engine'

export interface Hub {
  id: string
  label: string
  at: LngLat
  load: number
}

export interface Lane {
  id: string
  from: string
  to: string
  trucks: number
  delayed: boolean
}

/** Sample data. Replace it with your own network. */
export const hubs: Hub[] = [
  { id: 'lyon', label: 'Lyon', at: [4.84, 45.76], load: 82 },
  { id: 'madrid', label: 'Madrid', at: [-3.7, 40.42], load: 64 },
  { id: 'rotterdam', label: 'Rotterdam', at: [4.48, 51.92], load: 91 },
  { id: 'milan', label: 'Milan', at: [9.19, 45.46], load: 57 },
  { id: 'leipzig', label: 'Leipzig', at: [12.37, 51.34], load: 73 },
  { id: 'warsaw', label: 'Warsaw', at: [21.01, 52.23], load: 48 },
]

export const lanes: Lane[] = [
  { id: 'lyon-madrid', from: 'lyon', to: 'madrid', trucks: 18, delayed: false },
  { id: 'lyon-rotterdam', from: 'lyon', to: 'rotterdam', trucks: 26, delayed: true },
  { id: 'lyon-milan', from: 'lyon', to: 'milan', trucks: 14, delayed: false },
  { id: 'rotterdam-leipzig', from: 'rotterdam', to: 'leipzig', trucks: 22, delayed: false },
  { id: 'leipzig-warsaw', from: 'leipzig', to: 'warsaw', trucks: 17, delayed: true },
  { id: 'milan-leipzig', from: 'milan', to: 'leipzig', trucks: 9, delayed: false },
]

export const hubOf = (id: string) => hubs.find((hub) => hub.id === id)!
