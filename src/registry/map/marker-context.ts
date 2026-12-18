import { createContext, useContext, useEffect } from 'react'

export type MarkerPart = 'content' | 'label' | 'popup' | 'tooltip'

export interface MarkerContextValue {
  label?: string
  trigger: HTMLElement | null
  open: boolean
  hinted: boolean
  setOpen: (open: boolean) => void
  /** Tells the marker that a part exists, with the id used by ARIA attributes. */
  register: (part: MarkerPart, id: string) => () => void
}

export const MarkerContext = createContext<MarkerContextValue | null>(null)

export function useMarkerPart(part: MarkerPart, id: string) {
  const marker = useContext(MarkerContext)

  if (!marker) throw new Error('Marker parts must be rendered inside <MapMarker>.')

  const { register } = marker

  useEffect(() => register(part, id), [register, part, id])

  return marker
}
