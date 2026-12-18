'use client'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { engineIds, engineLabels } from '@/lib/engine-info'
import { setEngineId, useEngineId } from '@/lib/engine-store'
import { cn } from '@/lib/utils'
import { useTranslate } from '@/components/locale-provider'

export function EngineSelect({ className }: { className?: string }) {
  const t = useTranslate()
  const engineId = useEngineId()

  return (
    <Select
      items={engineLabels}
      value={engineId}
      onValueChange={(id) => id && setEngineId(id)}
      modal={false}
    >
      <SelectTrigger aria-label={t('Engine')} className={cn('w-36', className)}>
        <SelectValue />
      </SelectTrigger>

      <SelectContent alignItemWithTrigger={false} align="end">
        <SelectGroup>
          {engineIds.map((id) => (
            <SelectItem key={id} value={id}>
              {engineLabels[id]}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
