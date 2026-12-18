'use client'

import { Suspense, useEffect } from 'react'

import { liveBlocks } from '@/components/live-block'
import { liveExamples } from '@/components/live-example'
import type { BlockName } from '@/lib/blocks'
import { useEngineId } from '@/lib/engine-store'
import type { ExampleName } from '@/lib/examples'

/** An example or block alone on its page. Pictures and frames use it. */
export function Isolated({ name }: { name: ExampleName | BlockName }) {
  const engineId = useEngineId()
  const Live =
    name in liveBlocks ? liveBlocks[name as BlockName] : liveExamples[name as ExampleName]

  useEffect(() => {
    const follow = ({ key, newValue }: StorageEvent) => {
      if (key === 'theme') document.documentElement.classList.toggle('dark', newValue === 'dark')
    }

    window.addEventListener('storage', follow)

    return () => window.removeEventListener('storage', follow)
  }, [])

  return (
    <Suspense>
      <Live key={engineId} />
    </Suspense>
  )
}
