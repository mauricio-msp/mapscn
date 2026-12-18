import { NextResponse, type NextRequest } from 'next/server'

import { barePath, DEFAULT_LOCALE, locales, localize, type Locale } from '@/lib/i18n/config'
import { isKnownPath } from '@/lib/known-path'
import { source } from '@/lib/source'

const INNER = 'x-missing-page'

async function missing(request: NextRequest, locale: Locale) {
  const url = new URL(localize('/missing', locale), request.nextUrl.origin)

  if (!request.headers.has(INNER) && !request.headers.has('rsc')) {
    const page = await fetch(url, { headers: { [INNER]: '1' } }).catch(() => null)

    if (page?.ok) {
      return new NextResponse(page.body, {
        status: 404,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      })
    }
  }

  return NextResponse.rewrite(new URL(`/${locale}/missing`, request.url), { status: 404 })
}

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const locale = locales.find((item) => item === url.pathname.split('/')[1])

  if (locale === DEFAULT_LOCALE) {
    url.pathname = barePath(url.pathname)

    return NextResponse.redirect(url)
  }

  const language = locale ?? DEFAULT_LOCALE
  const isDoc = (slugs: string[]) => Boolean(source.getPage(slugs, language))

  if (!isKnownPath(barePath(url.pathname), isDoc)) return missing(request, language)

  if (locale) return NextResponse.next()

  url.pathname = `/${DEFAULT_LOCALE}${url.pathname}`

  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!api|_next|opengraph-image|.*\\..*).*)'],
}
