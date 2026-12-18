'use client'

import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { useMapContext } from '@/registry/map/context'
import { useMarkerPart } from '@/registry/map/marker-context'
import { PopupCard } from '@/registry/map/popup-card'
import { reveal } from '@/registry/map/reveal'
import { usePlacement } from '@/registry/map/use-placement'

export interface MarkerPopupProps {
  side?: 'top' | 'bottom'
  /** Adds an arrow that points at the marker. The popup leaves `side` when another one has more room, and the arrow follows. */
  arrow?: boolean
  className?: string
  children: ReactNode
}

/** Opens when the marker is activated. Only one popup stays open per map. */
export function MarkerPopup({
  side = 'top',
  arrow = false,
  className,
  children,
}: MarkerPopupProps) {
  const id = useId()
  const { map, getContainer, claimPopup } = useMapContext()
  const { label, trigger, open, setOpen } = useMarkerPart('popup', id)
  const cardRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [setOpen])

  usePlacement(cardRef, { enabled: arrow && open, side, offset: 2, item: trigger })

  useEffect(() => {
    const card = cardRef.current
    const container = getContainer()

    if (!open || !map || !card || !container) return

    const release = claimPopup(close)
    const stopClick = map.onClick(close)

    card.focus({ preventScroll: true })
    reveal(map, container, card)

    return () => {
      release()
      stopClick()
    }
  }, [open, map, close, claimPopup, getContainer])

  if (!open) return null

  return (
    <PopupCard
      ref={cardRef}
      id={id}
      label={label ?? 'Details'}
      data-side={arrow ? undefined : side}
      arrow={arrow}
      onClose={() => {
        close()
        trigger?.focus({ preventScroll: true })
      }}
      className={cn(
        'absolute data-side:left-1/2 data-side:-translate-x-1/2 data-[side=bottom]:top-full data-[side=bottom]:mt-2 data-[side=top]:bottom-full data-[side=top]:mb-2',
        className,
      )}
    >
      {children}
    </PopupCard>
  )
}
