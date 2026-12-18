import { Suspense } from 'react'

import { EngineUrl } from '@/components/engine-url'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getTranslate } from '@/lib/i18n/server'

export default async function SiteLayout({ children }: LayoutProps<'/[lang]'>) {
  const t = await getTranslate()

  return (
    <>
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('Skip to content')}
      </a>

      <Suspense>
        <EngineUrl />
      </Suspense>

      <SiteHeader />

      {children}

      <SiteFooter />
    </>
  )
}
