'use client'

import { usePathname } from 'next/navigation'

import type { NavGroup } from '@/lib/source'
import { Link } from '@/components/link'
import { useTranslate } from '@/components/locale-provider'
import { barePath } from '@/lib/i18n/config'

interface DocsNavProps {
  groups: NavGroup[]
  onNavigate?: () => void
}

export function DocsNav({ groups, onNavigate }: DocsNavProps) {
  const t = useTranslate()
  const pathname = barePath(usePathname())

  return (
    <nav aria-label={t('Documentation')} className="space-y-6 text-sm">
      {groups.map(({ title, pages }) => (
        <section key={title}>
          <h2 className="mb-1 px-2 font-medium">{title}</h2>

          <ul className="space-y-0.5">
            {pages.map((page) => (
              <li key={page.url}>
                <Link
                  href={page.url}
                  aria-current={barePath(page.url) === pathname ? 'page' : undefined}
                  onClick={onNavigate}
                  className="block rounded-md px-2 py-1.5 text-muted-foreground transition-colors -outline-offset-2 hover:bg-accent hover:text-accent-foreground aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground"
                >
                  {page.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}
