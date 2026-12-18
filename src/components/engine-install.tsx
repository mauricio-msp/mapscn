'use client'

import { CommandTabs } from '@/components/command-tabs'
import { useEngineId } from '@/lib/engine-store'
import { site } from '@/lib/site'
import { useTranslate } from '@/components/locale-provider'

/** Command that sets up the engine chosen in the site. */
export function EngineInstall({ className }: { className?: string }) {
  const t = useTranslate()
  const engineId = useEngineId()

  return (
    <CommandTabs
      args={`add ${site.namespace}/setup-${engineId}`}
      label={t('Copy install command')}
      className={className}
    />
  )
}
