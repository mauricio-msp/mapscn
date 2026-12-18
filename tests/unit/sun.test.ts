import { describe, expect, test } from 'vitest'

import type { LngLat } from '@/registry/map/engine'
import { nextSunEvent } from '@/registry/map/sun'

const GREENWICH: LngLat = [0, 51.48]
const MINUTE = 60_000

describe('nextSunEvent', () => {
  test.each([
    ['sunrise', '2026-06-21T00:30Z', '2026-06-21T03:43Z'],
    ['sunset', '2026-06-21T12:00Z', '2026-06-21T20:21Z'],
    ['sunrise', '2026-06-21T22:00Z', '2026-06-22T03:43Z'],
    ['sunset', '2026-12-21T12:00Z', '2026-12-21T15:53Z'],
  ])('finds the %s after %s', (kind, now, time) => {
    const next = nextSunEvent(GREENWICH, Date.parse(now))

    expect(next?.kind).toBe(kind)
    expect(Math.abs(next!.time - Date.parse(time))).toBeLessThan(5 * MINUTE)
  })

  test('always looks ahead, on every longitude', () => {
    const now = Date.parse('2026-03-20T09:00Z')

    for (let lng = -180; lng <= 180; lng += 15) {
      const next = nextSunEvent([lng, -3.7], now)

      expect(next!.time).toBeGreaterThan(now)
      expect(next!.time - now).toBeLessThan(13 * 60 * MINUTE)
    }
  })

  test('returns nothing when the sun stays up or down all day', () => {
    expect(nextSunEvent([18.95, 69.65], Date.parse('2026-06-21T12:00Z'))).toBeNull()
    expect(nextSunEvent([18.95, 69.65], Date.parse('2026-12-21T12:00Z'))).toBeNull()
  })
})
