'use client'

import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { useMarkerPart } from '@/registry/map/marker-context'

export interface MarkerTooltipProps {
  side?: 'top' | 'bottom'
  className?: string
  children: ReactNode
}

/** Appears on hover and focus. Never put information here that is not available elsewhere. */
export function MarkerTooltip({ side = 'top', className, children }: MarkerTooltipProps) {
  const id = useId()
  const { open, hinted } = useMarkerPart('tooltip', id)

  return (
    <div
      id={id}
      role="tooltip"
      hidden={open || !hinted}
      data-side={side}
      className={cn(
        'absolute left-1/2 -translate-x-1/2 data-[side=bottom]:top-full data-[side=bottom]:pt-1.5 data-[side=top]:bottom-full data-[side=top]:pb-1.5',
        className,
      )}
    >
      <div className="w-max max-w-52 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md">
        {children}
      </div>
    </div>
  )
}
