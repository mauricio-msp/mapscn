import { Check, CircleDashed, X } from 'lucide-react'

import { ScrollRegion } from '@/components/scroll-region'
import { engineMatrix, type Support } from '@/lib/engine-matrix'
import { engineIds, engineLabels } from '@/lib/engine-info'
import { getTranslate } from '@/lib/i18n/server'

const VALUES = {
  yes: { text: 'Yes', Icon: Check },
  partial: { text: 'Partly', Icon: CircleDashed },
  no: { text: 'No', Icon: X },
}

async function Cell({ value, evidence, note, notes }: Support & { notes: boolean }) {
  const t = await getTranslate()
  const { text, Icon } = VALUES[value]

  return (
    <td className="px-3 py-2">
      <span className="flex items-center gap-1.5">
        <Icon
          aria-hidden
          data-value={value}
          className="size-4 shrink-0 text-muted-foreground data-[value=yes]:text-primary"
        />
        {t(text)}
        {evidence === 'typed' && (
          <span className="text-muted-foreground">{t('(not run yet)')}</span>
        )}
      </span>

      {notes && note && <span className="mt-1 block text-muted-foreground">{t(note)}</span>}
    </td>
  )
}

export async function MatrixTable({ notes = false }: { notes?: boolean }) {
  const t = await getTranslate()

  return (
    <ScrollRegion label={t('Engine support')}>
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="border-b bg-muted">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">
              {t('Feature')}
            </th>

            {engineIds.map((id) => (
              <th key={id} scope="col" className="px-3 py-2 font-semibold">
                {engineLabels[id]}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y align-top">
          {engineMatrix.map(({ feature, support }) => (
            <tr key={feature}>
              <th scope="row" className="px-3 py-2 font-medium">
                {t(feature)}
              </th>

              {engineIds.map((id) => (
                <Cell key={id} {...support[id]} notes={notes} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  )
}
