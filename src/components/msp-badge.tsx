import { BorderBeam } from '@/components/border-beam'
import { getTranslate } from '@/lib/i18n/server'
import { site } from '@/lib/site'

const SIGNATURE = '</msp>'

export async function MspBadge() {
  const t = await getTranslate()

  return (
    <a
      href={site.author}
      target="_blank"
      rel="noreferrer"
      className="relative inline-flex h-6 items-center rounded-full border bg-background px-2.5 text-xs"
    >
      <span className="inline-flex items-center gap-1 text-shine">
        <span>{t('developed by')}</span>
        <span className="font-mono font-semibold">{SIGNATURE}</span>
      </span>

      <span className="sr-only">Maurício de Souza Porfírio</span>

      <BorderBeam />
    </a>
  )
}
