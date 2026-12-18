import { useSyncExternalStore } from 'react'

const MINUTE = 60_000

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000)

  return () => clearInterval(timer)
}

/** Start of the current minute, or `null` on the server, where the time would be old. */
export function useMinute() {
  return useSyncExternalStore<number | null>(
    subscribe,
    () => Math.floor(Date.now() / MINUTE) * MINUTE,
    () => null,
  )
}
