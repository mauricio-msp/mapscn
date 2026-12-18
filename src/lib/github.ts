import { cacheLife } from 'next/cache'

import { site } from '@/lib/site'

export async function getStars() {
  'use cache'

  cacheLife('hours')

  try {
    const response = await fetch(`https://api.github.com/repos/${site.repository}`, {
      signal: AbortSignal.timeout(5000),
    })

    const { stargazers_count: stars }: { stargazers_count?: number } = await response.json()

    return stars ?? null
  } catch {
    return null
  }
}
