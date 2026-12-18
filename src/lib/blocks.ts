import type { EngineId } from './engine-info.ts'

export interface Block {
  title: string
  description: string
  globe?: boolean
}

export const blocks = {
  'analytics-map': {
    title: 'Analytics Map',
    description: 'A dashboard with a world map, the top pages and the devices.',
  },
  'analytics-card': {
    title: 'Analytics Card',
    description: 'One number over a dotted map, ready for a grid of cards.',
  },
  choropleth: {
    title: 'Choropleth',
    description: 'Countries colored by a metric, with a tooltip, a legend and a table.',
  },
  'realtime-visitors': {
    title: 'Realtime Visitors',
    description: 'Active visitors on a dotted globe, next to a ranking of cities.',
    globe: true,
  },
  'delivery-tracker': {
    title: 'Delivery Tracker',
    description: 'A live order with the courier on the route, the time left and the steps.',
  },
  'uptime-monitor': {
    title: 'Uptime Monitor',
    description: 'Health, latency and uptime for the regions of a network.',
  },
  heatmap: {
    title: 'Heatmap',
    description: 'A year of earthquakes as density on a globe, with a magnitude filter.',
    globe: true,
  },
  'community-globe': {
    title: 'Community Globe',
    description: 'Members around the world, with a list and the local time of each one.',
    globe: true,
  },
  'logistics-network': {
    title: 'Logistics Network',
    description: 'Hubs and lanes of a freight network, with a side panel.',
  },
  'store-locator': {
    title: 'Store Locator',
    description: 'A search with filters that stays in step with the map.',
  },
} satisfies Record<string, Block>

export type BlockName = keyof typeof blocks

export const blockNames = Object.keys(blocks) as BlockName[]

export const GLOBE_ENGINES: EngineId[] = ['maplibre', 'mapbox']

export const GLOBE_REASON = 'This block needs a globe, and this engine only draws flat maps.'

export const componentOf = (name: BlockName) =>
  name.replaceAll(/(^|-)(\w)/g, (_, _dash, letter: string) => letter.toUpperCase())

/** The route that the block adds to the project. */
export const blockPage = (
  name: BlockName,
) => `import { ${componentOf(name)} } from '@/components/blocks/${name}/${name}'

export default function Page() {
  return (
    <main className="h-dvh">
      <${componentOf(name)} />
    </main>
  )
}
`
