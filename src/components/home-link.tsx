'use client'

import { Logo } from '@/components/logo'
import { site } from '@/lib/site'
import { Link } from '@/components/link'
import { useTranslate } from '@/components/locale-provider'

export function HomeLink({ onClick }: { onClick?: () => void }) {
  const t = useTranslate()

  return (
    <Link
      href="/"
      aria-label={t('{name} home', { name: site.name })}
      onClick={onClick}
      className="inline-flex rounded-md"
    >
      <Logo />
    </Link>
  )
}
