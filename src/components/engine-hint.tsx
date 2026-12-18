'use client'

import { engineLabels } from '@/lib/engine-info'
import { engineSetups } from '@/lib/engine-setup'
import { useEngineId } from '@/lib/engine-store'
import { Link } from '@/components/link'
import { useTranslate } from '@/components/locale-provider'
import { withNodes } from '@/lib/i18n/translate'

const CODE = 'rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.875em] break-words'

/** What the chosen engine needs before a component works. */
export function EngineHint() {
  const t = useTranslate()
  const engineId = useEngineId()
  const { packages, env } = engineSetups[engineId]
  const keys = env.filter(({ optional }) => !optional)

  return (
    <p data-engine-hint className="text-sm leading-6 text-muted-foreground">
      {withNodes(
        t(
          keys.length > 0
            ? 'First map in the project? Set up {engine} before. It installs {packages} and needs {keys}.'
            : 'First map in the project? Set up {engine} before. It installs {packages} and needs no key.',
        ),
        {
          engine: engineLabels[engineId],
          packages: <code className={CODE}>{packages.join(' ')}</code>,
          keys: <code className={CODE}>{keys.map(({ name }) => name).join(' ')}</code>,
        },
      )}{' '}
      <Link
        href="/docs/basics/installation#install-an-engine"
        className="font-medium text-foreground underline underline-offset-4"
      >
        {t('See the steps for {engine}', { engine: engineLabels[engineId] })}
      </Link>
    </p>
  )
}
