'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { useMapContext } from '@/registry/map/context'
import type { LngLat } from '@/registry/map/engine'
import { PopupCard } from '@/registry/map/popup-card'
import { reveal } from '@/registry/map/reveal'
import { useOverlay } from '@/registry/map/use-overlay'
import { usePlacement } from '@/registry/map/use-placement'

export interface MapPopupProps {
  at: LngLat
  /** Accessible name of the popup. */
  label: string
  /** Adds a close button and the Escape key. Stop rendering the popup when it runs. */
  onClose?: () => void
  /** Moves focus into the popup when it appears, and back when it closes. Use it when a user action opens the popup. */
  autoFocus?: boolean
  /** Adds an arrow that points at the place. The popup moves to the side of the place that has room, and the arrow follows. */
  arrow?: boolean
  /** Space in pixels between the place and the popup. Raise it to clear a marker on the same place. */
  offset?: number
  className?: string
  children: ReactNode
}

/** Popup for a place without a marker. */
export function MapPopup({
  at,
  label,
  onClose,
  autoFocus = false,
  arrow = false,
  offset = 8,
  className,
  children,
}: MapPopupProps) {
  const { map, getContainer } = useMapContext()
  const { overlay, anchorRef } = useOverlay('map-popup', at, {
    anchor: arrow ? 'center' : 'bottom',
    offset: [0, arrow ? 0 : -offset],
  })
  const previousRef = useRef<Element | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  usePlacement(cardRef, {
    enabled: arrow && Boolean(overlay),
    side: 'top',
    offset,
    position: at.join(),
  })

  useEffect(() => {
    const card = cardRef.current
    const container = getContainer()

    if (!map || !overlay || !card || !container || !autoFocus) return

    previousRef.current = document.activeElement
    card.focus({ preventScroll: true })
    reveal(map, container, card)
  }, [map, overlay, autoFocus, getContainer])

  const close = () => {
    const previous = previousRef.current

    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true })
    } else {
      getContainer()?.focus({ preventScroll: true })
    }

    onClose?.()
  }

  return (
    <>
      <span ref={anchorRef} hidden />

      {overlay &&
        createPortal(
          <PopupCard
            ref={cardRef}
            label={label}
            arrow={arrow}
            onClose={onClose && close}
            className={className}
          >
            {children}
          </PopupCard>,
          overlay,
        )}
    </>
  )
}
