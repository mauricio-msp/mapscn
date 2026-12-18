'use client'

import { CopyButton } from '@/components/copy-button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  packageManagers,
  runners,
  setPackageManager,
  usePackageManager,
} from '@/lib/package-manager'
import { useTranslate } from '@/components/locale-provider'
import { cn } from '@/lib/utils'

interface CommandTabsProps {
  /** Arguments of the shadcn CLI, such as `add @mapscn/map`. */
  args: string
  label: string
  className?: string
}

/** One shadcn command for each package manager. */
export function CommandTabs({ args, label, className }: CommandTabsProps) {
  const t = useTranslate()
  const manager = usePackageManager()
  const commandOf = (runner: string) => `${runner} shadcn@latest ${args}`

  return (
    <Tabs
      value={manager}
      onValueChange={(value) => setPackageManager(String(value))}
      className={cn('my-4 gap-0 rounded-xl border bg-muted/60 p-1', className)}
    >
      <div className="flex items-center justify-between pr-1 pb-1">
        <TabsList aria-label={t('Package manager')} className="bg-transparent">
          {packageManagers.map((id) => (
            <TabsTrigger key={id} value={id} className="px-2.5 font-mono text-xs">
              {id}
            </TabsTrigger>
          ))}
        </TabsList>

        <CopyButton text={commandOf(runners[manager])} label={label} />
      </div>

      {packageManagers.map((id) => (
        <TabsContent key={id} value={id} className="min-w-0 rounded-lg border bg-background">
          <ScrollArea>
            <code className="block w-max px-4 py-3 font-mono text-[0.8125rem] whitespace-nowrap">
              {commandOf(runners[id])}
            </code>

            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </TabsContent>
      ))}
    </Tabs>
  )
}
