import { expect, test } from 'vitest'

import { place, type PlacementInput } from '@/registry/map/placement'

const input = (at: [number, number], next: Partial<PlacementInput> = {}): PlacementInput => ({
  item: { x: at[0], y: at[1], width: 0, height: 0 },
  card: { width: 200, height: 100 },
  box: { width: 800, height: 500 },
  gap: 16,
  side: 'top',
  ...next,
})

const tip = ({ side, left, top, arrow }: ReturnType<typeof place>) =>
  side === 'top' || side === 'bottom' ? left + arrow : top + arrow

test('opens on the preferred side, centered on the item', () => {
  expect(place(input([400, 300]))).toEqual({ side: 'top', left: 300, top: 184, arrow: 100 })
  expect(place(input([400, 300], { side: 'bottom' }))).toEqual({
    side: 'bottom',
    left: 300,
    top: 316,
    arrow: 100,
  })
})

test('flips when the preferred side has no room', () => {
  expect(place(input([400, 60])).side).toBe('bottom')
  expect(place(input([400, 450], { side: 'bottom' })).side).toBe('top')
})

test('uses the sides when the map is too short', () => {
  const box = { width: 800, height: 180 }

  expect(place(input([200, 90], { box })).side).toBe('right')
  expect(place(input([700, 90], { box })).side).toBe('left')
})

test.each([
  [20, 300],
  [780, 300],
  [400, 60],
  [120, 490],
])('slides along the edge and keeps the arrow on the item at %i, %i', (x, y) => {
  const result = place(input([x, y]))

  expect(result.left).toBeGreaterThanOrEqual(0)
  expect(result.left + 200).toBeLessThanOrEqual(800)
  expect(tip(result)).toBe(x)
})

test('prefers the arrow over the margin when the item touches the edge', () => {
  expect(tip(place(input([795, 300])))).toBe(795)
})

test('follows the item out of the map without letting go of it', () => {
  const result = place(input([-300, 300]))

  expect(tip(result)).toBe(-300)
})

test('leaves room for the size of the item', () => {
  const item = { x: 380, y: 280, width: 40, height: 40 }

  expect(place(input([0, 0], { item })).top).toBe(164)
})
