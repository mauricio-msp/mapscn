'use client'

import { Monitor, Smartphone, SquareArrowOutUpRight, Tablet } from 'lucide-react'
import { useState } from 'react'

import { Capture } from '@/components/capture'
import { EngineNotice, MissingKeyNotice } from '@/components/engine-notice'
import { EngineSelect } from '@/components/engine-select'
import { buttonVariants } from '@/components/ui/button'
import { blocks, GLOBE_ENGINES, GLOBE_REASON, type Block, type BlockName } from '@/lib/blocks'
import { useEngineId } from '@/lib/engine-store'
import { engines } from '@/lib/engines'
import { useLocale, useTranslate } from '@/components/locale-provider'
import { localize } from '@/lib/i18n/config'

const SIZES = [
  { id: 'desktop', label: 'Desktop', Icon: Monitor },
  { id: 'tablet', label: 'Tablet', Icon: Tablet },
  { id: 'phone', label: 'Phone', Icon: Smartphone },
]

export function BlockPreview({ name }: { name: BlockName }) {
  const t = useTranslate()
  const locale = useLocale()
  const engineId = useEngineId()
  const [size, setSize] = useState('desktop')

  const { title, globe }: Block = blocks[name]
  const { label, missingKey } = engines[engineId]
  const supported = !globe || GLOBE_ENGINES.includes(engineId)
  const live = supported && !missingKey
  const view = `${localize(`/view/${name}`, locale)}?engine=${engineId}`

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex gap-1 rounded-xl bg-muted p-1">
          <legend className="sr-only">{t('Preview width')}</legend>

          {SIZES.map(({ id, label: name_, Icon }) => (
            <label
              key={id}
              className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-ring dark:has-checked:bg-input"
            >
              <input
                type="radio"
                name="width"
                checked={size === id}
                onChange={() => setSize(id)}
                className="sr-only"
              />
              <Icon aria-hidden className="size-4" />
              <span className="max-sm:sr-only">{t(name_)}</span>
            </label>
          ))}
        </fieldset>

        <div className="flex items-center gap-2">
          <EngineSelect className="md:hidden" />

          {live && (
            <a href={view} className={buttonVariants({ variant: 'outline' })}>
              <SquareArrowOutUpRight aria-hidden className="size-4" />
              {t('Full page')}
            </a>
          )}
        </div>
      </div>

      <div
        data-size={size}
        className="relative mx-auto h-176 overflow-hidden rounded-xl border bg-card transition-[max-width] duration-300 motion-reduce:transition-none max-w-full data-[size=phone]:max-w-93.75 data-[size=tablet]:max-w-3xl"
      >
        {live ? (
          <iframe
            src={view}
            title={t('{title} preview', { title: t(title) })}
            loading="lazy"
            className="size-full"
          />
        ) : (
          <>
            <Capture name={name} title={t(title)} className="size-full object-contain object-top" />

            {supported ? (
              <MissingKeyNotice engineId={engineId} />
            ) : (
              <EngineNotice
                title={t('Not available in {engine}', { engine: label })}
                to={GLOBE_ENGINES[0]}
              >
                {t(GLOBE_REASON)}
              </EngineNotice>
            )}
          </>
        )}
      </div>
    </div>
  )
}
