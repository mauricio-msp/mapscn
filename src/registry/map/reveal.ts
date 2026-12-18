import type { MapInstance } from '@/registry/map/engine'

const MARGIN = 12

function shift(start: number, end: number, from: number, to: number) {
  if (start < from + MARGIN) return start - from - MARGIN

  return end > to - MARGIN ? Math.min(end - to + MARGIN, start - from - MARGIN) : 0
}

/** Pans just enough to bring an element inside the map. */
export function reveal(map: MapInstance, container: HTMLElement, target: HTMLElement) {
  const box = target.getBoundingClientRect()
  const bounds = container.getBoundingClientRect()
  const x = shift(box.left, box.right, bounds.left, bounds.right)
  const y = shift(box.top, box.bottom, bounds.top, bounds.bottom)

  if (!x && !y) return

  map.setViewport(
    { center: map.unproject([bounds.width / 2 + x, bounds.height / 2 + y]) },
    { animate: true },
  )
}
