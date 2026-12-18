import type { ReactNode } from 'react'

import { Code } from '@/components/code'
import { EngineSteps } from '@/components/engine-steps'
import { engineIds, type EngineId } from '@/lib/engine-info'
import { engineSetups } from '@/lib/engine-setup'
import { engineFile } from '@/lib/registry-items'

const envFile = (id: EngineId) =>
  engineSetups[id].env
    .map(({ name, optional }) => `${optional ? '# Optional\n' : ''}${name}=`)
    .join('\n')

type ByEngine = Record<EngineId, ReactNode>

/** Steps to install the chosen engine, from the command to the launch. */
export function EngineSetup() {
  const files = Object.fromEntries(
    engineIds.map((id) => [
      id,
      <Code key={id} code={engineFile(id)} lang="ts" title="lib/map-engine.ts" />,
    ]),
  ) as ByEngine

  const env = Object.fromEntries(
    engineIds
      .filter((id) => engineSetups[id].env.length > 0)
      .map((id) => [id, <Code key={id} code={envFile(id)} lang="bash" title=".env.local" />]),
  ) as ByEngine

  return <EngineSteps files={files} env={env} />
}
