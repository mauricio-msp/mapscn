'use client'

import { useTranslate } from '@/components/locale-provider'

/** Shape of a page while its content arrives. The header and the navigation are already there. */
export function PageLoading() {
  const t = useTranslate()

  return (
    <main
      id="content"
      tabIndex={-1}
      aria-busy
      className="mx-auto w-full max-w-[88rem] px-4 py-10 outline-none sm:px-8"
    >
      <p className="sr-only">{t('Loading page')}</p>

      <div aria-hidden className="animate-pulse space-y-4 motion-reduce:animate-none">
        <div className="h-10 w-2/3 max-w-sm rounded-md bg-muted" />
        <div className="h-6 w-full max-w-xl rounded-md bg-muted" />
        <div className="mt-10 h-96 rounded-xl bg-muted" />
      </div>
    </main>
  )
}
