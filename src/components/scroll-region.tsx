import type { ReactNode } from 'react'

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'

/** Wide content that scrolls by itself. */
export function ScrollRegion({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      data-scroll-region
      className="my-6 overflow-hidden rounded-lg border"
    >
      <ScrollArea>
        {children}

        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  )
}
