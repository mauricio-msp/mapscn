'use client'

import { Logo, type LogoProps } from '@/components/logo'
import { site } from '@/lib/site'
import { Link } from '@/components/link'
import { useTranslate } from '@/components/locale-provider'

interface HomeLinkProps {
  animate?: LogoProps['animate']
  onClick?: () => void
}

export function HomeLink({ animate, onClick }: HomeLinkProps) {
  const t = useTranslate()

  return (
    <Link
      href="/"
      aria-label={t('{name} home', { name: site.name })}
      onClick={onClick}
      className="inline-flex rounded-md"
    >
      <Logo animate={animate} />
    </Link>
  )
}
