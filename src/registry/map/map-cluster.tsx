'use client'

import type { Feature, FeatureCollection } from 'geojson'
import { useCallback, useEffect, useMemo, useState } from 'react'
import Supercluster, { type AnyProps, type ClusterFeature, type PointFeature } from 'supercluster'

import { cn } from '@/lib/utils'
import { useMapContext } from '@/registry/map/context'
import type { LayerEvents, LngLat, MapInstance, PointStyle } from '@/registry/map/engine'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'
import { useLayer, type ReadColor } from '@/registry/map/use-layer'

export interface MapClusterProps<Item extends { at: LngLat }> {
  /** Keep the same array between renders, since a new one rebuilds the index. */
  items: Item[]
  /** Grouping distance in pixels. */
  radius?: number
  /** Zoom from which nothing is grouped anymore. */
  maxZoom?: number
  /** Color of single points. CSS variable name or any CSS color. */
  color?: string
  /** Radius of single points in pixels. */
  pointRadius?: number
  /** Pointer only. Offer the same action in `MapList`. */
  onSelect?: (item: Item) => void
  /** Accessible name of a group. */
  groupLabel?: (count: number) => string
  className?: string
}

type Entry = PointFeature<{ index: number }> | ClusterFeature<AnyProps>

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] }

const compact = new Intl.NumberFormat('en', { notation: 'compact' })

const create = (map: MapInstance, events?: LayerEvents) =>
  map.addPoints(EMPTY, () => ({ color: '', radius: 0 }), events)

const isGroup = (entry: Entry): entry is ClusterFeature<AnyProps> => 'cluster' in entry.properties

function sizeOf(count: number) {
  if (count >= 1000) return 'large'

  return count >= 100 ? 'medium' : 'small'
}

export function MapCluster<Item extends { at: LngLat }>({
  items,
  radius = 60,
  maxZoom = 14,
  color = '--primary',
  pointRadius = 6,
  onSelect,
  groupLabel = (count) => `Group of ${count}. Zoom in`,
  className,
}: MapClusterProps<Item>) {
  const { map, getContainer } = useMapContext()
  const [entries, setEntries] = useState<Entry[]>([])

  const index = useMemo(
    () =>
      new Supercluster<{ index: number }>({ radius, maxZoom: maxZoom - 1, extent: 512 }).load(
        items.map(({ at }, position) => ({
          type: 'Feature',
          properties: { index: position },
          geometry: { type: 'Point', coordinates: at },
        })),
      ),
    [items, radius, maxZoom],
  )

  useEffect(() => {
    if (!map) return

    const update = () => {
      const [[west, south], [east, north]] = map.getBounds()
      const zoom = Math.max(0, Math.floor(map.getViewport().zoom))
      const padLng = (east - west) / 4
      const padLat = (north - south) / 4

      setEntries(
        index.getClusters([west - padLng, south - padLat, east + padLng, north + padLat], zoom),
      )
    }

    update()

    return map.onMoveEnd(update)
  }, [map, index])

  const groups = useMemo(() => entries.filter(isGroup), [entries])

  const singles = useMemo<FeatureCollection>(
    () => ({ type: 'FeatureCollection', features: entries.filter((entry) => !isGroup(entry)) }),
    [entries],
  )

  const style = useCallback(
    (read: ReadColor) => {
      const point = { color: read(color), radius: pointRadius }

      return () => point
    },
    [color, pointRadius],
  )

  useLayer<FeatureCollection, (feature: Feature) => PointStyle>({
    create,
    data: singles,
    style,
    onClick: onSelect && ((feature) => onSelect(items[feature.properties?.index])),
  })

  return groups.map(({ geometry, properties: { cluster_id: id, point_count: count } }) => {
    const at = geometry.coordinates as LngLat

    const expand = () => {
      getContainer()?.focus({ preventScroll: true })
      map?.setViewport({ center: at, zoom: index.getClusterExpansionZoom(id) }, { animate: true })
    }

    return (
      <MapMarker key={id} at={at} label={groupLabel(count)} onClick={expand}>
        <MarkerContent
          data-size={sizeOf(count)}
          className={cn(
            'grid size-9 place-items-center rounded-full border-2 border-background bg-primary text-xs font-semibold text-primary-foreground shadow-md data-[size=large]:size-14 data-[size=medium]:size-11',
            className,
          )}
        >
          {compact.format(count)}
        </MarkerContent>
      </MapMarker>
    )
  })
}
