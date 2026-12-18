import { NextResponse, type NextRequest } from 'next/server'

import { barePath, DEFAULT_LOCALE, locales } from '@/lib/i18n/config'

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const locale = locales.find((item) => item === url.pathname.split('/')[1])

  if (locale === DEFAULT_LOCALE) {
    url.pathname = barePath(url.pathname)

    return NextResponse.redirect(url)
  }

  if (locale) return NextResponse.next()

  url.pathname = `/${DEFAULT_LOCALE}${url.pathname}`

  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!api|_next|opengraph-image|.*\\..*).*)'],
}
