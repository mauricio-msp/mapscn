import { useEffect, useState } from 'react'

const TICK = 1000
const STEP = 0.01

/** Simulates the position of the courier. Replace it with the position your service sends. */
export function useDelivery(live: boolean) {
  const [progress, setProgress] = useState(0.35)

  useEffect(() => {
    if (!live) return

    const timer = setInterval(() => setProgress((value) => Math.min(1, value + STEP)), TICK)

    return () => clearInterval(timer)
  }, [live])

  return progress
}
