'use client'

import type { ReactNode } from 'react'

import { CommandTabs } from '@/components/command-tabs'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { engineIds, engineLabels, type EngineId } from '@/lib/engine-info'
import { engineSetups } from '@/lib/engine-setup'
import { setEngineId, useEngineId } from '@/lib/engine-store'
import { site } from '@/lib/site'
import { Link } from '@/components/link'
import { useTranslate } from '@/components/locale-provider'
import { withNodes } from '@/lib/i18n/translate'

interface EngineStepsProps {
  files: Record<EngineId, ReactNode>
  env: Record<EngineId, ReactNode>
}

const CODE = 'rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.875em] break-words'
const LINK = 'font-medium text-primary underline underline-offset-4'

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="space-y-3">
      <h3 className="text-base font-semibold">{title}</h3>

      {children}
    </li>
  )
}

function Steps({ id, file, env }: { id: EngineId; file: ReactNode; env: ReactNode }) {
  const t = useTranslate()
  const { packages, types, account, steps } = engineSetups[id]

  return (
    <ol className="space-y-8 text-base">
      <Step title={t('Run the command')}>
        <CommandTabs args={`add ${site.namespace}/setup-${id}`} label={t('Copy install command')} />

        <p className="leading-7">
          {withNodes(
            t(
              types
                ? 'It installs {packages} and the types {types}, and adds the components to {folder}. You do not need to install a package by hand.'
                : 'It installs {packages}, and adds the components to {folder}. You do not need to install a package by hand.',
            ),
            {
              packages: <code className={CODE}>{packages.join(' ')}</code>,
              types: <code className={CODE}>{types}</code>,
              folder: <code className={CODE}>components/map</code>,
            },
          )}
        </p>
      </Step>

      {account ? (
        <Step title={t('Add the key')}>
          <p className="leading-7">
            <a href={account.href} className={LINK}>
              {t(account.label)}
            </a>
            {t(', put it in this file and restart the development server.')}
          </p>

          {env}
        </Step>
      ) : (
        <Step title={t('No key needed')}>
          <p className="leading-7">
            {t('{engine} works without an account.', { engine: engineLabels[id] })}
          </p>
        </Step>
      )}

      <Step title={t('Check the engine file')}>
        <p className="leading-7">
          {t(
            'The command writes this file. Every map of the project reads it, and it is the only place that names the engine.',
          )}
        </p>

        {file}
      </Step>

      <Step title={t('Before you publish')}>
        <ul className="list-disc space-y-1.5 pl-5 leading-7">
          {steps.map(({ text, link }) => (
            <li key={text}>
              {t(text)}{' '}
              {link && (
                <Link href={link.href} className={LINK}>
                  {t(link.label)}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </Step>
    </ol>
  )
}

export function EngineSteps({ files, env }: EngineStepsProps) {
  const t = useTranslate()
  const engineId = useEngineId()

  return (
    <Tabs value={engineId} onValueChange={(id) => setEngineId(String(id))} className="my-6 gap-6">
      <TabsList
        aria-label={t('Map engine')}
        className="h-auto! max-w-full flex-wrap justify-start rounded-xl"
      >
        {engineIds.map((id) => (
          <TabsTrigger key={id} value={id} className="h-8 flex-none px-3">
            {engineLabels[id]}
          </TabsTrigger>
        ))}
      </TabsList>

      {engineIds.map((id) => (
        <TabsContent key={id} value={id} className="min-w-0">
          <Steps id={id} file={files[id]} env={env[id]} />
        </TabsContent>
      ))}
    </Tabs>
  )
}
