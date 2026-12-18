'use client'

import { Suspense, useId, useRef, useState, type ReactNode } from 'react'

import { Capture } from '@/components/capture'
import { CopyButton } from '@/components/copy-button'
import { EngineNotice, MissingKeyNotice } from '@/components/engine-notice'
import { liveExamples } from '@/components/live-example'
import { Button } from '@/components/ui/button'
import { useEngineId } from '@/lib/engine-store'
import { engines } from '@/lib/engines'
import { enginesOf, examples, type Example, type ExampleName } from '@/lib/examples'
import { useLiveSlot } from '@/lib/live-slots'
import { useTranslate } from '@/components/locale-provider'

function Preview({ name }: { name: ExampleName }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const t = useTranslate()
  const engineId = useEngineId()
  const live = useLiveSlot(boxRef)

  const { label, missingKey } = engines[engineId]
  const available = enginesOf(name)
  const supported = available.includes(engineId)
  const Live = liveExamples[name]

  return (
    <div ref={boxRef} data-preview={name} className="relative h-[26rem] overflow-hidden bg-muted">
      {!supported && (
        <>
          <Capture
            name={name}
            title={t(examples[name].title)}
            className="size-full object-cover object-right-bottom opacity-60"
          />

          <EngineNotice title={t('Not available in {engine}', { engine: label })} to={available[0]}>
            {t((examples[name] as Example).reason ?? '')}
          </EngineNotice>
        </>
      )}

      {supported && missingKey && (
        <>
          <Capture
            name={name}
            title={t(examples[name].title)}
            className="size-full object-cover object-right-bottom"
          />

          <MissingKeyNotice engineId={engineId} />
        </>
      )}

      {supported && !missingKey && live && (
        <Suspense>
          <Live key={engineId} />
        </Suspense>
      )}
    </div>
  )
}

/** The map with its code below. The code starts folded. */
export function ExampleCard({ name, code }: { name: ExampleName; code: ReactNode }) {
  const t = useTranslate()
  const codeId = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <div data-example={name} className="overflow-hidden rounded-xl border">
      <Preview name={name} />

      <div
        data-code
        data-expanded={expanded}
        className="group/code relative border-t bg-code text-sm"
      >
        <CopyButton label={t('Copy code')} className="absolute top-2 right-2 z-10 bg-code" />

        <div
          id={codeId}
          inert={!expanded}
          className="line-numbers max-h-28 overflow-hidden transition-[max-height] duration-300 ease-out group-data-[expanded=true]/code:max-h-[32rem] motion-reduce:transition-none"
        >
          {code}
        </div>

        <div className="flex justify-center group-data-[expanded=false]/code:absolute group-data-[expanded=false]/code:inset-x-0 group-data-[expanded=false]/code:bottom-0 group-data-[expanded=false]/code:bg-linear-to-t group-data-[expanded=false]/code:from-code group-data-[expanded=false]/code:from-30% group-data-[expanded=false]/code:pt-10 group-data-[expanded=false]/code:pb-3 group-data-[expanded=true]/code:border-t group-data-[expanded=true]/code:py-2">
          <Button
            variant="outline"
            aria-expanded={expanded}
            aria-controls={codeId}
            onClick={() => setExpanded(!expanded)}
            className="shadow-xs dark:bg-background"
          >
            {expanded ? t('Hide code') : t('Show code')}
          </Button>
        </div>
      </div>
    </div>
  )
}
