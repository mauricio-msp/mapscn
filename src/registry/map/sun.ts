import type { LngLat } from '@/registry/map/engine'

const DAY = 86_400_000
/** Noon of 1 January 2000, the origin of the sunrise equation. */
const EPOCH = Date.UTC(2000, 0, 1, 12)
const TILT = 23.4397
const HORIZON = -0.833

const sin = (deg: number) => Math.sin((deg * Math.PI) / 180)

const cos = (deg: number) => Math.cos((deg * Math.PI) / 180)

function daylight([lng, lat]: LngLat, cycle: number) {
  const noon = cycle - lng / 360
  const anomaly = 357.5291 + 0.98560028 * noon
  const center = 1.9148 * sin(anomaly) + 0.02 * sin(2 * anomaly) + 0.0003 * sin(3 * anomaly)
  const longitude = anomaly + center + 282.9372
  const transit = noon + 0.0053 * sin(anomaly) - 0.0069 * sin(2 * longitude)
  const declination = Math.asin(sin(longitude) * sin(TILT))
  const angle =
    (sin(HORIZON) - sin(lat) * Math.sin(declination)) / (cos(lat) * Math.cos(declination))

  if (Math.abs(angle) > 1) return null

  const half = Math.acos(angle) / (2 * Math.PI)

  return { sunrise: EPOCH + (transit - half) * DAY, sunset: EPOCH + (transit + half) * DAY }
}

/** Next sunrise or sunset, within a few minutes. It is `null` while the sun does not rise or set. */
export function nextSunEvent(at: LngLat, now: number) {
  const cycle = Math.round((now - EPOCH) / DAY + at[0] / 360)

  for (const day of [cycle, cycle + 1]) {
    const times = daylight(at, day)

    if (!times) return null

    if (now < times.sunrise) return { kind: 'sunrise' as const, time: times.sunrise }

    if (now < times.sunset) return { kind: 'sunset' as const, time: times.sunset }
  }

  return null
}
