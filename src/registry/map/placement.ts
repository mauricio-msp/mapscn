export type Side = 'top' | 'right' | 'bottom' | 'left'

interface Size {
  width: number
  height: number
}

interface Rect extends Size {
  x: number
  y: number
}

export interface PlacementInput {
  item: Rect
  card: Size
  box: Size
  gap: number
  side: 'top' | 'bottom'
}

export interface Placement {
  side: Side
  left: number
  top: number
  arrow: number
}

const MARGIN = 12
const CORNER = 18

const clamp = (value: number, min: number, max: number) =>
  max < min ? (min + max) / 2 : Math.min(Math.max(value, min), max)

function slide(center: number, length: number, limit: number) {
  const inside = clamp(center - length / 2, MARGIN, limit - length - MARGIN)
  const corner = Math.min(CORNER, length / 2)
  const start = clamp(inside, center - length + corner, center - corner)

  return { start, arrow: center - start }
}

export function place({ item, card, box, gap, side: preferred }: PlacementInput): Placement {
  const x = item.x + item.width / 2
  const y = item.y + item.height / 2

  const room: Record<Side, number> = {
    top: item.y - gap - MARGIN - card.height,
    bottom: box.height - item.y - item.height - gap - MARGIN - card.height,
    right: box.width - item.x - item.width - gap - MARGIN - card.width,
    left: item.x - gap - MARGIN - card.width,
  }

  const order: Side[] = [preferred, preferred === 'top' ? 'bottom' : 'top', 'right', 'left']
  const roomiest = order.reduce((best, side) => (room[side] > room[best] ? side : best))
  const side = order.find((option) => room[option] >= 0) ?? roomiest

  if (side === 'top' || side === 'bottom') {
    const { start, arrow } = slide(x, card.width, box.width)
    const top = side === 'top' ? item.y - gap - card.height : item.y + item.height + gap

    return { side, left: start, top, arrow }
  }

  const { start, arrow } = slide(y, card.height, box.height)
  const left = side === 'left' ? item.x - gap - card.width : item.x + item.width + gap

  return { side, left, top: start, arrow }
}
