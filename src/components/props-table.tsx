import { ScrollRegion } from '@/components/scroll-region'
import api from '@/generated/api.json'
import { getTranslate } from '@/lib/i18n/server'

interface Prop {
  name: string
  type: string
  required: boolean
  default?: string
  description: string
}

export type ComponentName = keyof typeof api

export const componentNames = Object.keys(api) as ComponentName[]

export async function PropsTable({ of }: { of: ComponentName }) {
  const t = await getTranslate()
  const { html } = api[of]
  const props: Prop[] = api[of].props

  return (
    <div className="my-6">
      {props.length > 0 && (
        <ScrollRegion label={t('Props of {name}', { name: of })}>
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b bg-muted">
              <tr>
                {['Prop', 'Type', 'Default', 'Description'].map((title) => (
                  <th key={title} scope="col" className="px-3 py-2 font-semibold">
                    {t(title)}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y align-top">
              {props.map(({ name, type, required, default: initial, description }) => (
                <tr key={name}>
                  <th scope="row" className="px-3 py-2 font-mono font-semibold whitespace-nowrap">
                    {name}

                    {required && (
                      <span className="block font-sans font-normal text-primary">
                        {t('Required')}
                      </span>
                    )}
                  </th>

                  <td className="max-w-64 px-3 py-2 font-mono break-words">{type}</td>
                  <td className="max-w-40 px-3 py-2 font-mono break-words">{initial}</td>
                  <td className="px-3 py-2">{t(description)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      )}

      {html && (
        <p className="mt-2 text-sm text-muted-foreground">
          {t('{name} also accepts the attributes of the HTML element it renders.', { name: of })}
        </p>
      )}
    </div>
  )
}
