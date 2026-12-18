import type { Metadata } from 'next'

import { getTranslate } from '@/lib/i18n/server'

export async function missingMetadata(): Promise<Metadata> {
  const t = await getTranslate()

  return { title: t('Page not found'), robots: { index: false } }
}
