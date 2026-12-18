import type { LngLat } from '@/registry/map/engine'

export type Status = 'up' | 'slow' | 'down'

export interface Region {
  id: string
  label: string
  at: LngLat
  status: Status
  latency: number | null
  uptime: number
  /** One value for each of the last 24 hours. */
  history: Status[]
}

const day = (changes: Record<number, Status> = {}) =>
  Array.from({ length: 24 }, (_, hour): Status => changes[hour] ?? 'up')

/** Sample data. Replace it with the answer of your monitoring service. */
export const regions: Region[] = [
  {
    id: 'gru',
    label: 'São Paulo',
    at: [-46.63, -23.55],
    status: 'up',
    latency: 38,
    uptime: 99.99,
    history: day(),
  },
  {
    id: 'iad',
    label: 'Virginia',
    at: [-77.45, 38.95],
    status: 'up',
    latency: 24,
    uptime: 99.98,
    history: day({ 5: 'slow' }),
  },
  {
    id: 'fra',
    label: 'Frankfurt',
    at: [8.68, 50.11],
    status: 'slow',
    latency: 412,
    uptime: 99.71,
    history: day({ 14: 'slow', 22: 'slow', 23: 'slow' }),
  },
  {
    id: 'bom',
    label: 'Mumbai',
    at: [72.88, 19.08],
    status: 'up',
    latency: 61,
    uptime: 99.95,
    history: day({ 9: 'slow' }),
  },
  {
    id: 'sin',
    label: 'Singapore',
    at: [103.82, 1.35],
    status: 'down',
    latency: null,
    uptime: 98.12,
    history: day({ 21: 'slow', 22: 'down', 23: 'down' }),
  },
  {
    id: 'syd',
    label: 'Sydney',
    at: [151.21, -33.87],
    status: 'up',
    latency: 47,
    uptime: 99.97,
    history: day(),
  },
]

export const STATUS_TEXT: Record<Status, string> = { up: 'Working', slow: 'Slow', down: 'Down' }
