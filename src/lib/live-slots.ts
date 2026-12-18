'use client'

import { useEffect, useState, type RefObject } from 'react'

const MAX_LIVE = 4

const active: { release: () => void }[] = []

/** Tells if a preview may hold a live map: near the screen, and one of the last four to get there. */
export function useLiveSlot(ref: RefObject<HTMLElement | null>) {
  const [live, setLive] = useState(false)

  useEffect(() => {
    const slot = { release: () => setLive(false) }

    const leave = () => {
      const index = active.indexOf(slot)

      if (index >= 0) active.splice(index, 1)

      setLive(false)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          leave()

          return
        }

        if (active.includes(slot)) return

        active.push(slot)
        setLive(true)

        if (active.length > MAX_LIVE) active.shift()!.release()
      },
      { rootMargin: '200px' },
    )

    observer.observe(ref.current!)

    return () => {
      observer.disconnect()
      leave()
    }
  }, [ref])

  return live
}
