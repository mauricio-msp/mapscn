'use client'

import { useStaticSearch } from 'fumadocs-core/search/client'
import type { Root, RootContent } from 'hast'
import { BookOpen, Box, FileText, Hash, LayoutTemplate, type LucideIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import type { SearchGroup } from '@/lib/source'
import { useLocale, useTranslate } from '@/components/locale-provider'

interface SearchPanelProps {
  groups: SearchGroup[]
  onNavigate: () => void
}

interface ResultProps {
  id: string
  title: string
  detail?: string
  Icon: LucideIcon
  onSelect: () => void
}

const LIMIT = 12

const ICONS: Record<string, LucideIcon> = {
  basics: BookOpen,
  components: Box,
  guides: FileText,
  blocks: LayoutTemplate,
}

/** Plain text of a result. A table row repeats its header, so only the cells count. */
function textOf(root: Root) {
  const read = (node: Root | RootContent): string => {
    if (node.type === 'text') return node.value
    if (node.type === 'element' && node.tagName === 'thead') return ''

    return 'children' in node
      ? node.children.map(read).join(node.type === 'element' && node.tagName === 'tr' ? ' ' : '')
      : ''
  }

  return read(root).replaceAll(/\s+/g, ' ').trim()
}

function Result({ id, title, detail, Icon, onSelect }: ResultProps) {
  return (
    <CommandItem value={id} onSelect={onSelect} className="cursor-pointer items-start py-2">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md border bg-background">
        <Icon aria-hidden className="text-muted-foreground" />
      </span>

      <span className="min-w-0">
        <span className="line-clamp-1 font-medium">{title}</span>

        {detail && <span className="line-clamp-1 text-muted-foreground">{detail}</span>}
      </span>
    </CommandItem>
  )
}

export function SearchPanel({ groups, onNavigate }: SearchPanelProps) {
  const t = useTranslate()
  const locale = useLocale()
  const router = useRouter()
  const { search, onSearchChange, isLoading, data, error } = useStaticSearch({ locale })

  const term = search.trim().toLowerCase()

  const visit = (url: string) => {
    onNavigate()
    router.push(url)
  }

  const matches = groups
    .map(({ id, title, items }) => ({
      id,
      title,
      items: items.filter((item) =>
        `${item.title} ${item.description}`.toLowerCase().includes(term),
      ),
    }))
    .filter(({ items }) => items.length > 0)

  const pages = new Map(groups.flatMap(({ items }) => items.map((item) => [item.url, item])))
  const listed = new Set(matches.flatMap(({ items }) => items.map(({ url }) => url)))

  const mentions = (term ? (data?.items ?? []) : [])
    .flatMap((item) => ('rows' in item ? item.rows : item))
    .map(({ id, url, type, hastContent }) => ({
      id,
      url,
      heading: type === 'heading',
      text: textOf(hastContent),
      page: pages.get(url.split('#')[0]),
    }))
    .filter(({ url, text }) => text && !listed.has(url))
    .slice(0, LIMIT)

  const total = listed.size + mentions.length
  const settled = term && !isLoading

  return (
    <Command label={t('Search the documentation')} shouldFilter={false} loop>
      <CommandInput
        placeholder={t('Search components, guides and blocks')}
        value={search}
        onValueChange={onSearchChange}
      />

      <output
        data-visible={Boolean(error || (settled && total === 0))}
        className="block px-4 py-10 text-center text-sm text-muted-foreground data-[visible=false]:sr-only"
      >
        {error && t('The search index could not be loaded. Check your connection and try again.')}
        {settled &&
          !error &&
          t(total ? '{total} results for "{search}"' : 'No results for "{search}"', {
            total,
            search,
          })}
      </output>

      <CommandList className="mt-1 max-h-[min(60vh,28rem)]">
        {matches.map(({ id, title, items }) => (
          <CommandGroup key={id} heading={title}>
            {items.map((item) => (
              <Result
                key={item.url}
                id={item.url}
                title={item.title}
                detail={item.description}
                Icon={ICONS[id] ?? FileText}
                onSelect={() => visit(item.url)}
              />
            ))}
          </CommandGroup>
        ))}

        {mentions.length > 0 && (
          <CommandGroup heading={t('In the text')}>
            {mentions.map(({ id, url, heading, text, page }) => (
              <Result
                key={id}
                id={id}
                title={text}
                detail={page?.title === text ? page.description : page?.title}
                Icon={heading ? Hash : FileText}
                onSelect={() => visit(url)}
              />
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )
}
