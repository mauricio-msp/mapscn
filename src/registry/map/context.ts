import { createContext, useContext } from 'react'

import type { MapEngine, MapInstance, Theme } from '@/registry/map/engine'

export interface MapContextValue {
  map: MapInstance | null
  native: unknown
  engineName: string | null
  theme: Theme
  getContainer: () => HTMLElement | null
  /** Closes the popup that was open before. Returns a function that gives the turn back. */
  claimPopup: (close: () => void) => () => void
  trackOverlay: (anchor: HTMLElement, overlay: HTMLElement) => () => void
}

export const MapContext = createContext<MapContextValue | null>(null)

export function useMapContext() {
  const context = useContext(MapContext)

  if (!context) throw new Error('Map components must be rendered inside <Map>.')

  return context
}

/** Returns the current map, or `null` while the engine is loading. */
export function useMap() {
  return useMapContext().map
}

/** Returns the vendor map, or `null` when another engine is active or still loading. */
export function useNativeMap<Native>(engine: MapEngine<Native>) {
  const { native, engineName } = useMapContext()

  return engineName === engine.name ? (native as Native) : null
}
