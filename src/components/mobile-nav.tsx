'use client'

import { Menu } from 'lucide-react'
import { useState } from 'react'

import { DocsNav } from '@/components/docs-nav'
import { EngineSelect } from '@/components/engine-select'
import { HomeLink } from '@/components/home-link'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { mainNav } from '@/lib/nav'
import type { NavGroup } from '@/lib/source'
import { Link } from '@/components/link'
import { useTranslate } from '@/components/locale-provider'
import { LanguageSwitch } from '@/components/language-switch'

export function MobileNav({ groups }: { groups: NavGroup[] }) {
  const t = useTranslate()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" aria-label={t('Open menu')} className="md:hidden" />
        }
      >
        <Menu aria-hidden />
      </SheetTrigger>

      <SheetContent className="gap-0">
        <SheetHeader>
          <SheetTitle className="sr-only">{t('Menu')}</SheetTitle>

          <HomeLink onClick={close} />
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-6 px-4 pb-6">
            <div className="flex gap-2">
              <EngineSelect className="flex-1" />
              <LanguageSwitch className="border-border sm:hidden" />
            </div>

            <nav aria-label={t('Main')} className="flex flex-col">
              {mainNav.map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  className="rounded-md px-2 py-1.5 font-medium hover:bg-accent hover:text-accent-foreground"
                >
                  {t(label)}
                </Link>
              ))}
            </nav>

            <DocsNav groups={groups} onNavigate={close} />
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
