import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

import type { BlockName } from '@/lib/blocks'

const load = <Name extends string>(
  importBlock: () => Promise<Record<Name, ComponentType>>,
  name: Name,
) => lazy(async () => ({ default: (await importBlock())[name] }))

export const liveBlocks: Record<BlockName, LazyExoticComponent<ComponentType>> = {
  'analytics-map': load(
    () => import('@/registry/blocks/analytics-map/analytics-map'),
    'AnalyticsMap',
  ),
  'analytics-card': load(
    () => import('@/registry/blocks/analytics-card/analytics-card'),
    'AnalyticsCard',
  ),
  choropleth: load(() => import('@/registry/blocks/choropleth/choropleth'), 'Choropleth'),
  'realtime-visitors': load(
    () => import('@/registry/blocks/realtime-visitors/realtime-visitors'),
    'RealtimeVisitors',
  ),
  'delivery-tracker': load(
    () => import('@/registry/blocks/delivery-tracker/delivery-tracker'),
    'DeliveryTracker',
  ),
  'uptime-monitor': load(
    () => import('@/registry/blocks/uptime-monitor/uptime-monitor'),
    'UptimeMonitor',
  ),
  heatmap: load(() => import('@/registry/blocks/heatmap/heatmap'), 'Heatmap'),
  'community-globe': load(
    () => import('@/registry/blocks/community-globe/community-globe'),
    'CommunityGlobe',
  ),
  'logistics-network': load(
    () => import('@/registry/blocks/logistics-network/logistics-network'),
    'LogisticsNetwork',
  ),
  'store-locator': load(
    () => import('@/registry/blocks/store-locator/store-locator'),
    'StoreLocator',
  ),
}
