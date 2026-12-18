import { highlight } from 'fumadocs-core/highlight'
import { cacheLife } from 'next/cache'
import type { ComponentProps } from 'react'

import { CopyButton } from '@/components/copy-button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { codeThemes } from '@/lib/code-themes'
import { cn } from '@/lib/utils'
import { getTranslate } from '@/lib/i18n/server'

export async function CodeFrame({ title, className, children }: ComponentProps<'figure'>) {
  const t = await getTranslate()

  return (
    <figure
      data-code
      className={cn('relative overflow-hidden rounded-lg border bg-code text-sm', className)}
    >
      {title && (
        <figcaption className="border-b px-4 py-2 pr-12 text-muted-foreground">{title}</figcaption>
      )}

      <CopyButton label={t('Copy code')} className="absolute top-1 right-1 z-10 bg-code" />

      {children}
    </figure>
  )
}

export function Pre({ className, style: _style, ...props }: ComponentProps<'pre'>) {
  return (
    <ScrollArea className="**:data-[slot=scroll-area-viewport]:max-h-[32rem]">
      <pre
        {...props}
        className={cn(
          'shiki w-max min-w-full p-4 pr-12 font-mono text-[0.8125rem] leading-relaxed',
          className,
        )}
      />

      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}

interface CodeContentProps {
  code: string
  lang?: string
}

/** Highlighted code without a frame. */
export async function CodeContent({ code, lang = 'tsx' }: CodeContentProps) {
  'use cache'

  cacheLife('max')

  return highlight(code.trim(), {
    lang,
    themes: codeThemes,
    defaultColor: false,
    components: { pre: Pre },
  })
}

interface CodeProps extends CodeContentProps {
  title?: string
  className?: string
}

export function Code({ code, lang, title, className }: CodeProps) {
  return (
    <CodeFrame title={title} className={className}>
      <CodeContent code={code} lang={lang} />
    </CodeFrame>
  )
}
