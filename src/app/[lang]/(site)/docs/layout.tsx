import { DocsNav } from '@/components/docs-nav'
import { ScrollArea } from '@/components/ui/scroll-area'
import { docsNav } from '@/lib/source'
import { getLocale } from '@/lib/i18n/server'

export default async function DocsLayout({ children }: LayoutProps<'/[lang]/docs'>) {
  return (
    <div className="mx-auto grid max-w-[88rem] gap-10 px-4 sm:px-8 md:grid-cols-[13rem_minmax(0,1fr)]">
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] md:block">
        <ScrollArea className="h-full">
          <div className="py-8 pr-4">
            <DocsNav groups={docsNav(await getLocale())} />
          </div>
        </ScrollArea>
      </aside>

      {children}
    </div>
  )
}
