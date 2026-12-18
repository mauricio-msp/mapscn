import { blockNames, blocks } from '@/lib/blocks'
import { localize } from '@/lib/i18n/config'
import { site } from '@/lib/site'
import { docsNav, source } from '@/lib/source'

export function GET() {
  const pages = new Map(source.getPages('en').map((page) => [page.url, page]))

  const groups = docsNav('en').map(({ title, pages: items }) => {
    const lines = items.map(
      ({ title: name, url }) =>
        `- [${name}](${site.url}${url}): ${pages.get(url)?.data.description}`,
    )

    return `## ${title}\n\n${lines.join('\n')}`
  })

  const blockLines = blockNames.map(
    (name) =>
      `- [${blocks[name].title}](${site.url}${localize(`/blocks/${name}`, 'en')}): ${blocks[name].description}`,
  )

  const text = [
    `# ${site.name}`,
    `> ${site.description}`,
    `Coordinates are always [lng, lat]. Install with \`npx shadcn@latest add ${site.namespace}/setup-maplibre\`. Rules for coding agents: ${site.url}/skill/SKILL.md`,
    ...groups,
    `## Blocks\n\n${blockLines.join('\n')}`,
  ].join('\n\n')

  return new Response(`${text}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
