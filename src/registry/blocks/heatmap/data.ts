import type { LngLat } from '@/registry/map/engine'

interface Earthquake {
  id: string
  label: string
  description: string
  at: LngLat
}

export const strongest: Earthquake[] = [
  {
    id: 'us6000qw60',
    label: '8.8, Kamchatka Peninsula, Russia',
    description: '2025-07-29',
    at: [160.24, 52.49],
  },
  {
    id: 'us7000qx2g',
    label: '7.8, 140 km E of Petropavlovsk-Kamchatsky, Russia',
    description: '2025-09-18',
    at: [160.72, 53.14],
  },
  {
    id: 'us7000pn9s',
    label: '7.7, Mandalay, Burma (Myanmar)',
    description: '2025-03-28',
    at: [95.94, 22.01],
  },
  {
    id: 'us6000rtdt',
    label: '7.6, Aomori Prefecture, Japan',
    description: '2025-12-08',
    at: [142.18, 41],
  },
  {
    id: 'us6000rgf4',
    label: '7.6, Drake Passage',
    description: '2025-10-10',
    at: [-61.82, -60.19],
  },
  {
    id: 'us7000pcdl',
    label: '7.6, 210 km SSW of George Town, Cayman Islands',
    description: '2025-02-08',
    at: [-82.39, 17.65],
  },
  {
    id: 'us6000r2xq',
    label: '7.5, Southern Drake Passage',
    description: '2025-08-22',
    at: [-61.92, -60.32],
  },
  {
    id: 'us6000rfwz',
    label: '7.4, 12 km E of Santiago, Philippines',
    description: '2025-10-10',
    at: [126.69, 7.29],
  },
  {
    id: 'us7000qvw5',
    label: '7.4, 105 km E of Petropavlovsk-Kamchatsky, Russia',
    description: '2025-09-13',
    at: [160.19, 53.2],
  },
  {
    id: 'us7000qdyl',
    label: '7.4, Eastern Kamchatka, Russia',
    description: '2025-07-20',
    at: [160.68, 52.83],
  },
]
