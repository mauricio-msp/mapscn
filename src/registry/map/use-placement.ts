import { useEffect, type RefObject } from 'react'

import { useMapContext } from '@/registry/map/context'
import { place } from '@/registry/map/placement'

const ARROW_SIZE = 8

interface PlacementOptions {
  enabled: boolean
  side: 'top' | 'bottom'
  offset: number
  /** Element that the arrow points at. Without it, the arrow points at the place of the overlay. */
  item?: Element | null
  /** Changes when the place moves. */
  position?: string
}

/** Keeps a card inside the map, on the side with room, and its arrow on the item. */
export function usePlacement(
  cardRef: RefObject<HTMLElement | null>,
  { enabled, side, offset, item, position }: PlacementOptions,
) {
  const { map, getContainer } = useMapContext()

  useEffect(() => {
    const card = cardRef.current
    const container = getContainer()

    if (!enabled || !map || !card || !container) return

    const update = () => {
      const origin = card.offsetParent

      if (!origin) return

      const bounds = container.getBoundingClientRect()
      const parent = origin.getBoundingClientRect()
      const target = (item ?? origin).getBoundingClientRect()

      const next = place({
        item: {
          x: target.x - bounds.x,
          y: target.y - bounds.y,
          width: target.width,
          height: target.height,
        },
        card: { width: card.offsetWidth, height: card.offsetHeight },
        box: bounds,
        gap: offset + ARROW_SIZE,
        side,
      })

      card.dataset.placement = next.side
      card.style.left = `${next.left + bounds.x - parent.x}px`
      card.style.top = `${next.top + bounds.y - parent.y}px`

      const vertical = next.side === 'top' || next.side === 'bottom'
      const border = vertical ? card.clientLeft : card.clientTop

      card.style.setProperty('--arrow', `${next.arrow - border}px`)
    }

    update()

    const frame = requestAnimationFrame(update)
    const stopMove = map.onMove(update)
    const stopMoveEnd = map.onMoveEnd(update)
    const observer = new ResizeObserver(update)

    observer.observe(card)
    observer.observe(container)

    return () => {
      cancelAnimationFrame(frame)
      stopMove()
      stopMoveEnd()
      observer.disconnect()
    }
  }, [map, cardRef, getContainer, enabled, side, offset, item, position])
}
