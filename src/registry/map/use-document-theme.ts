import { useSyncExternalStore } from 'react'

import type { Theme } from '@/registry/map/engine'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)

  observer.observe(document.documentElement, { attributeFilter: ['class', 'data-theme'] })

  return () => observer.disconnect()
}

function getTheme(): Theme {
  const { classList, dataset } = document.documentElement

  return classList.contains('dark') || dataset.theme === 'dark' ? 'dark' : 'light'
}

export function useDocumentTheme() {
  return useSyncExternalStore<Theme>(subscribe, getTheme, () => 'light')
}
