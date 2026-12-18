'use client'

import NextLink from 'next/link'
import type { ComponentProps } from 'react'

import { useLocale } from '@/components/locale-provider'
import { localize } from '@/lib/i18n/config'

interface LinkProps extends Omit<ComponentProps<typeof NextLink>, 'href'> {
  href: string
}

const isPage = (href: string) => href.startsWith('/') && !/\.\w+$/.test(href)

export function Link({ href, ...props }: LinkProps) {
  const locale = useLocale()

  return <NextLink href={isPage(href) ? localize(href, locale) : href} {...props} />
}
