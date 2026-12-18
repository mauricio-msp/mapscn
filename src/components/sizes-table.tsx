import sizes from '@/generated/sizes.json'
import { getTranslate } from '@/lib/i18n/server'

const format = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`

export async function SizesTable() {
  const t = await getTranslate()

  return (
    <table className="my-6 w-full text-left text-sm">
      <caption className="mb-2 text-left text-muted-foreground">
        {t(
          'Measured with gzip, without React, the map library, cn and lucide-react. The check fails above the limit.',
        )}
      </caption>

      <thead className="border-b">
        <tr>
          {['Code', 'Size', 'Limit'].map((title) => (
            <th key={title} scope="col" className="py-2 pr-3 font-semibold">
              {t(title)}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="divide-y tabular-nums">
        {sizes.map(({ name, size, sizeLimit }) => (
          <tr key={name}>
            <th scope="row" className="py-2 pr-3 font-medium">
              {t(name)}
            </th>
            <td className="py-2 pr-3 whitespace-nowrap">{format(size)}</td>
            <td className="py-2 whitespace-nowrap">{format(sizeLimit)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
