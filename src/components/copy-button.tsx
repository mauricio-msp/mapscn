'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useTranslate } from '@/components/locale-provider'

interface CopyButtonProps {
  /** Text to copy. Without it, the button copies the code block it sits in. */
  text?: string
  label: string
  className?: string
}

export function CopyButton({ text, label, className }: CopyButtonProps) {
  const t = useTranslate()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return

    const timer = setTimeout(() => setCopied(false), 2000)

    return () => clearTimeout(timer)
  }, [copied])

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      onClick={async (event) => {
        const block = event.currentTarget.closest('[data-code]')?.querySelector('pre')

        await navigator.clipboard.writeText(text ?? block?.textContent ?? '')
        setCopied(true)
      }}
      className={cn('text-muted-foreground', className)}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}

      <output className="sr-only">{copied && t('Copied')}</output>
    </Button>
  )
}
