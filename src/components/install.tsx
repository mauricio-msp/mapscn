import { CommandTabs } from '@/components/command-tabs'
import { EngineHint } from '@/components/engine-hint'
import { site } from '@/lib/site'
import { getTranslate } from '@/lib/i18n/server'

export async function Install({ item }: { item: string }) {
  const t = await getTranslate()
  const standalone = /^(setup|engine)-/.test(item)

  return (
    <div>
      <CommandTabs args={`add ${site.namespace}/${item}`} label={t('Copy install command')} />

      {!standalone && <EngineHint />}
    </div>
  )
}

export async function RegistryAdd() {
  const t = await getTranslate()

  return (
    <CommandTabs
      args={`registry add "${site.namespace}=${site.url}/r/{name}.json"`}
      label={t('Copy registry command')}
    />
  )
}

export async function ShadcnInit() {
  const t = await getTranslate()

  return <CommandTabs args="init" label={t('Copy init command')} />
}
