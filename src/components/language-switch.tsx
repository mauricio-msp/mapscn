'use client'

import { Languages } from 'lucide-react'
import { usePathname } from 'next/navigation'

import { useLocale } from '@/components/locale-provider'
import { buttonVariants } from '@/components/ui/button'
import { languageTags, localeNames, locales, localize } from '@/lib/i18n/config'
import { cn } from '@/lib/utils'

export function LanguageSwitch({ className }: { className?: string }) {
  const pathname = usePathname()
  const current = useLocale()

  return locales
    .filter((locale) => locale !== current)
    .map((locale) => (
      <a
        key={locale}
        href={localize(pathname, locale)}
        hrefLang={languageTags[locale]}
        lang={languageTags[locale]}
        className={cn(buttonVariants({ variant: 'ghost' }), className)}
      >
        <Languages aria-hidden className="size-4" />
        <span aria-hidden className="uppercase">
          {locale}
        </span>
        <span className="sr-only">{localeNames[locale]}</span>
      </a>
    ))
}
