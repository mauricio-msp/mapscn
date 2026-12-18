'use client'

import { Moon, Sun } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useTranslate } from '@/components/locale-provider'

function toggle() {
  const dark = document.documentElement.classList.toggle('dark')

  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    return
  }
}

export function ThemeToggle() {
  const t = useTranslate()

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t('Switch between light and dark')}
      onClick={toggle}
    >
      <Sun aria-hidden className="dark:hidden" />
      <Moon aria-hidden className="hidden dark:block" />
    </Button>
  )
}
