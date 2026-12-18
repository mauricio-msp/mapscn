import { useCallback, useEffect, useRef, useState } from 'react'

import { useMapContext } from '@/registry/map/context'
import type { LngLat, OverlayHandle, OverlayOptions } from '@/registry/map/engine'
import { cn } from '@/lib/utils'

function createOverlay(slot: string) {
  const overlay = document.createElement('div')
  const stop = (event: Event) => event.stopPropagation()

  overlay.dataset.slot = slot
  overlay.className = cn(
    'font-sans text-sm text-foreground data-raised:z-1000!',
    "focus-within:opacity-100! [&[style*='opacity:_0;']]:pointer-events-none",
  )
  overlay.addEventListener('click', stop)
  overlay.addEventListener('dblclick', stop)

  return overlay
}

/** Keeps an HTML element attached to a place. Render `anchorRef` where the element belongs in the focus order. */
export function useOverlay(
  slot: string,
  [lng, lat]: LngLat,
  { anchor = 'center', offset: [x, y] = [0, 0] }: OverlayOptions = {},
) {
  const { map, trackOverlay } = useMapContext()

  const anchorRef = useRef<HTMLSpanElement>(null)
  const handleRef = useRef<OverlayHandle>(null)
  const atRef = useRef<LngLat>([lng, lat])
  const [overlay, setOverlay] = useState<HTMLElement | null>(null)

  if (map && !overlay) setOverlay(createOverlay(slot))

  const move = useCallback((at: LngLat) => {
    atRef.current = at
    handleRef.current?.move(at)
  }, [])

  useEffect(() => move([lng, lat]), [move, lng, lat])

  useEffect(() => {
    if (!map || !overlay) return

    const handle = map.addOverlay(overlay, atRef.current, { anchor, offset: [x, y] })
    const untrack = trackOverlay(anchorRef.current!, overlay)
    handleRef.current = handle

    return () => {
      handleRef.current = null
      untrack()
      handle.remove()
    }
  }, [map, overlay, anchor, x, y, trackOverlay])

  return { overlay, anchorRef, atRef, move }
}
