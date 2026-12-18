'use client'

import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import type { EngineId } from '@/lib/engine-info'
import { setEngineId } from '@/lib/engine-store'
import { engines } from '@/lib/engines'
import { useTranslate } from '@/components/locale-provider'
import { withNodes } from '@/lib/i18n/translate'

interface EngineNoticeProps {
  title: string
  children: ReactNode
  /** Engine offered by the button. */
  to: EngineId
}

export function EngineNotice({ title, children, to }: EngineNoticeProps) {
  const t = useTranslate()

  return (
    <div className="absolute inset-x-3 bottom-3 rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-lg sm:max-w-md">
      <p className="font-semibold">{title}</p>

      <p className="mt-1 text-muted-foreground">{children}</p>

      <Button onClick={() => setEngineId(to)} className="mt-3">
        {t('Show it in {engine}', { engine: engines[to].label })}
      </Button>
    </div>
  )
}

export function MissingKeyNotice({ engineId }: { engineId: EngineId }) {
  const t = useTranslate()
  const { label, missingKey } = engines[engineId]

  return (
    <EngineNotice title={t('{engine} needs a key', { engine: label })} to="maplibre">
      {withNodes(
        t(
          'This site runs without one, so you see a picture made with MapLibre. In your project, set {key}.',
        ),
        { key: <code className="font-mono break-all text-foreground">{missingKey}</code> },
      )}
    </EngineNotice>
  )
}
