'use client'

import { SearchIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { SearchPanel } from '@/components/search-panel'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Kbd } from '@/components/ui/kbd'
import type { SearchGroup } from '@/lib/source'
import { useTranslate } from '@/components/locale-provider'

export function Search({ groups }: { groups: SearchGroup[] }) {
  const t = useTranslate()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return

      event.preventDefault()
      setOpen(true)
    }

    document.addEventListener('keydown', handleKey)

    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="px-2 font-normal text-muted-foreground max-lg:border-transparent max-lg:bg-transparent lg:w-56 lg:justify-start"
          />
        }
      >
        <SearchIcon aria-hidden />
        <span className="max-lg:sr-only">{t('Search')}</span>
        <Kbd aria-hidden className="ml-auto max-lg:hidden">
          Ctrl K
        </Kbd>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="top-[12vh] translate-y-0 gap-0 overflow-hidden rounded-xl p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">{t('Search the documentation')}</DialogTitle>

        <DialogDescription className="sr-only">
          {t('Use the arrow keys to choose a page and Enter to open it.')}
        </DialogDescription>

        <SearchPanel groups={groups} onNavigate={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
