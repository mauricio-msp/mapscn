import { CircleCheck, OctagonX, TriangleAlert } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { Status } from '@/registry/blocks/uptime-monitor/data'

const ICONS = { up: CircleCheck, slow: TriangleAlert, down: OctagonX }

/** Each status has its own shape, so color is not the only sign. */
export function StatusIcon({ status, className }: { status: Status; className?: string }) {
  const Icon = ICONS[status]

  return (
    <Icon
      aria-hidden
      data-status={status}
      className={cn(
        'size-5 text-chart-4 data-[status=down]:text-destructive data-[status=slow]:text-chart-3',
        className,
      )}
    />
  )
}
