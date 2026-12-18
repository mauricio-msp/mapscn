'use client'

import { List, X } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/utils'
import { useMapContext } from '@/registry/map/context'
import type { LngLat } from '@/registry/map/engine'

export interface MapListItem {
  id: string
  at: LngLat
  label: string
  description?: ReactNode
}

export interface MapListProps<Item extends MapListItem> {
  /** Accessible name of the list, such as "Stores". */
  label: string
  items: Item[]
  selectedId?: string
  onSelect?: (item: Item) => void
  /** Zoom used when an item is selected. Without it the zoom stays the same. */
  zoom?: number
  /** Renders the list in an element outside of the map, always visible. Pass `null` while it is not ready. */
  target?: HTMLElement | null
  className?: string
}

/** The same data of the map as a list, for people who cannot see or point at it. */
export function MapList<Item extends MapListItem>({
  label,
  items,
  selectedId,
  onSelect,
  zoom,
  target,
  className,
}: MapListProps<Item>) {
  const id = useId()
  const { map } = useMapContext()
  const [open, setOpen] = useState(false)

  const select = (item: Item) => {
    map?.setViewport({ center: item.at, ...(zoom !== undefined && { zoom }) }, { animate: true })
    onSelect?.(item)
  }

  const list = (
    <ul
      id={id}
      aria-label={label}
      data-slot="map-list"
      className={cn('flex flex-col gap-0.5 overflow-y-auto overscroll-contain p-1', className)}
    >
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            aria-current={item.id === selectedId ? 'true' : undefined}
            onClick={() => select(item)}
            className="flex min-h-9 w-full cursor-pointer flex-col justify-center rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset aria-[current=true]:bg-accent aria-[current=true]:font-semibold"
          >
            <span>{item.label}</span>

            {item.description && (
              <span className="text-xs font-normal text-foreground/75">{item.description}</span>
            )}
          </button>
        </li>
      ))}
    </ul>
  )

  if (target) return createPortal(list, target)

  if (target === null) return null

  return (
    <div className="pointer-events-none absolute bottom-8 left-3 z-10 flex max-h-[calc(100%-5rem)] max-w-[calc(100%-5rem)] flex-col items-start justify-end gap-2 *:pointer-events-auto">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        className="order-last flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground shadow-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring"
      >
        {open ? <X aria-hidden className="size-4" /> : <List aria-hidden className="size-4" />}
        {label} ({items.length})
      </button>

      {open && (
        <div className="flex min-h-0 w-60 max-w-full flex-col rounded-md border border-border bg-background text-foreground shadow-lg">
          {list}
        </div>
      )}
    </div>
  )
}
