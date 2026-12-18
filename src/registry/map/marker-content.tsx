'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/utils'
import { useMarkerPart } from '@/registry/map/marker-context'

export type MarkerContentProps = ComponentProps<'span'>

/** Replaces the default pin. */
export function MarkerContent(props: MarkerContentProps) {
  const { trigger } = useMarkerPart('content', useId())

  return trigger && createPortal(<span {...props} />, trigger)
}

export interface MarkerLabelProps {
  side?: 'top' | 'bottom'
  className?: string
  children: ReactNode
}

/** Visible text next to the marker. Keep the same words in the `label` of the marker. */
export function MarkerLabel({ side = 'bottom', className, children }: MarkerLabelProps) {
  const { trigger } = useMarkerPart('label', useId())

  return (
    trigger &&
    createPortal(
      <span
        data-side={side}
        className={cn(
          'absolute left-1/2 w-max max-w-40 -translate-x-1/2 rounded bg-background/90 px-1 text-xs font-medium text-foreground',
          'data-[side=bottom]:top-full data-[side=top]:bottom-full',
          className,
        )}
      >
        {children}
      </span>,
      trigger,
    )
  )
}
