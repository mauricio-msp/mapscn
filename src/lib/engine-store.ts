'use client'

import { useSyncExternalStore } from 'react'

import { DEFAULT_ENGINE, engineIds, toEngineId, type EngineId } from '@/lib/engine-info'
import { site } from '@/lib/site'

const KEY = `${site.name}-engine`
const listeners = new Set<() => void>()

let current: EngineId | null = null

function readStorage() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function getEngineId(): EngineId {
  if (typeof window === 'undefined') return DEFAULT_ENGINE

  current ??= toEngineId(new URLSearchParams(window.location.search).get('engine') ?? readStorage())

  return current
}

/** Writes the engine to the address, so the page can be shared as it is. */
export function syncEngineUrl() {
  const url = new URL(window.location.href)
  const id = getEngineId()

  if (url.searchParams.get('engine') === id) return
  if (id === DEFAULT_ENGINE && !url.searchParams.has('engine')) return

  url.searchParams.set('engine', id)
  window.history.replaceState(window.history.state, '', url)
}

export function setEngineId(next: string) {
  const id = engineIds.find((option) => option === next)

  if (!id || id === getEngineId()) return

  current = id

  try {
    localStorage.setItem(KEY, id)
  } catch {}

  syncEngineUrl()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => listeners.delete(listener)
}

export function useEngineId() {
  return useSyncExternalStore(subscribe, getEngineId, () => DEFAULT_ENGINE)
}
