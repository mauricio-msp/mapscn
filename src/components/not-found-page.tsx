import { Link } from '@/components/link'
import { LogoMark } from '@/components/logo'
import { PageTransition } from '@/components/page-transition'
import { buttonVariants } from '@/components/ui/button'
import { getTranslate } from '@/lib/i18n/server'
import { cn } from '@/lib/utils'

export async function NotFoundPage() {
  const t = await getTranslate()

  return (
    <PageTransition>
      <main
        id="content"
        tabIndex={-1}
        className="flex min-h-[calc(100svh-3.5rem)] flex-col items-center justify-center px-4 py-16 text-center outline-none"
      >
        <p className="sr-only">404</p>

        <div
          aria-hidden
          className="flex items-center font-logo text-8xl leading-none font-bold sm:text-9xl"
        >
          <span className="brand-text">4</span>
          <LogoMark className="size-24 sm:size-32" />
          <span className="brand-text">4</span>
        </div>

        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {t('This place is not on the map')}
        </h1>

        <p className="mt-3 max-w-[46ch] text-lg text-balance text-muted-foreground">
          {t('The page does not exist or has moved to another address.')}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants({ size: 'lg' })}>
            {t('Back to the home page')}
          </Link>

          <Link href="/docs" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}>
            {t('Read the documentation')}
          </Link>
        </div>
      </main>
    </PageTransition>
  )
}
