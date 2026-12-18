'use client'

import Image from 'next/image'

import { cn } from '@/lib/utils'
import { useTranslate } from '@/components/locale-provider'

interface CaptureProps {
  name: string
  title: string
  className?: string
  sizes?: string
}

/** Static picture of an example or block, one for each theme. The hidden one is never downloaded. */
export function Capture({
  name,
  title,
  className,
  sizes = '(min-width: 768px) 800px, 100vw',
}: CaptureProps) {
  const t = useTranslate()

  return ['light', 'dark'].map((theme) => (
    <Image
      key={theme}
      src={`/previews/${name}-${theme}.webp`}
      alt={t('{title}, drawn with MapLibre', { title })}
      width={1200}
      height={750}
      sizes={sizes}
      data-theme-image={theme}
      className={cn(
        'data-[theme-image=dark]:hidden dark:data-[theme-image=dark]:block dark:data-[theme-image=light]:hidden',
        className,
      )}
    />
  ))
}
