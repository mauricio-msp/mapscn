import { useCallback, useEffect, useRef, useState } from 'react'

import type { LngLat } from '@/registry/map/engine'

export interface UserPosition {
  at: LngLat
  /** Radius in meters around `at`. */
  accuracy: number
  /** Meters above sea level. */
  altitude: number | null
  /** Meters per second. */
  speed: number | null
  /** Direction of travel in degrees, clockwise from north. */
  heading: number | null
  /** Moment of the reading, in milliseconds. */
  updatedAt: number
}

const OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: 10_000, maximumAge: 10_000 }
const MESSAGE_DURATION = 4000

/** Follows the device after `locate()`, until `clear()`. `onFound` runs once for each `locate()`. */
export function useUserLocation(onFound: (position: UserPosition) => void) {
  const onFoundRef = useRef(onFound)
  const watchRef = useRef<number | null>(null)
  const positionRef = useRef<UserPosition | null>(null)

  const [position, setPosition] = useState<UserPosition | null>(null)
  const [locating, setLocating] = useState(false)
  const [message, setMessage] = useState({ text: '', brief: false })

  useEffect(() => {
    onFoundRef.current = onFound
  })

  const stop = useCallback(() => {
    if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current)

    watchRef.current = null
    positionRef.current = null
  }, [])

  useEffect(() => stop, [stop])

  useEffect(() => {
    if (!message.brief) return

    const hide = setTimeout(() => setMessage({ text: '', brief: false }), MESSAGE_DURATION)

    return () => clearTimeout(hide)
  }, [message])

  const clear = (text: string, brief = false) => {
    stop()
    setPosition(null)
    setLocating(false)
    setMessage({ text, brief })
  }

  const found = (next: UserPosition) => {
    setMessage({ text: 'Map centered on your location.', brief: true })
    onFoundRef.current(next)
  }

  const locate = () => {
    if (positionRef.current) {
      found(positionRef.current)

      return
    }

    if (locating) return

    if (!navigator.geolocation) {
      setMessage({ text: 'Location is not available in this browser.', brief: false })

      return
    }

    setLocating(true)
    setMessage({ text: 'Finding your location.', brief: false })

    watchRef.current = navigator.geolocation.watchPosition(
      ({ coords, timestamp }) => {
        const first = !positionRef.current

        const next: UserPosition = {
          at: [coords.longitude, coords.latitude],
          accuracy: coords.accuracy,
          altitude: coords.altitude,
          speed: coords.speed,
          heading: coords.heading,
          updatedAt: timestamp,
        }

        positionRef.current = next
        setPosition(next)
        setLocating(false)

        if (first) found(next)
      },
      (error) => {
        const denied = error.code === error.PERMISSION_DENIED

        if (positionRef.current && !denied) return

        clear(denied ? 'Location permission was denied.' : 'Your location could not be found.')
      },
      OPTIONS,
    )
  }

  return {
    position,
    locating,
    message: message.text,
    locate,
    clear: () => clear('Your location is hidden.', true),
  }
}
