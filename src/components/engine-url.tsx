'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { syncEngineUrl } from '@/lib/engine-store'

/** Keeps `?engine=` in the address after a navigation. */
export function EngineUrl() {
  const pathname = usePathname()

  useEffect(syncEngineUrl, [pathname])

  return null
}
