'use client'

import { X } from 'lucide-react'
import type { ComponentProps, SyntheticEvent } from 'react'

import { cn } from '@/lib/utils'

interface PopupCardProps extends Omit<ComponentProps<'div'>, 'role'> {
  label: string
  onClose?: () => void
  arrow?: boolean
}

const stop = (event: SyntheticEvent) => event.stopPropagation()

export function PopupCard({
  label,
  onClose,
  arrow = false,
  className,
  children,
  ...props
}: PopupCardProps) {
  return (
    <div
      {...props}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      data-closable={Boolean(onClose)}
      data-arrow={arrow}
      onMouseDown={stop}
      onPointerDown={stop}
      onTouchStart={stop}
      onWheel={stop}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !onClose) return

        event.stopPropagation()
        onClose()
      }}
      className={cn(
        'group/popup relative isolate w-max max-w-64 cursor-auto rounded-lg border border-border bg-popover p-3 text-left text-sm text-popover-foreground shadow-lg outline-none select-text',
        'transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none starting:scale-95 starting:opacity-0',
        'focus-visible:ring-3 focus-visible:ring-ring data-[closable=true]:pr-10 data-[arrow=true]:absolute',
        className,
      )}
    >
      {arrow && (
        <span
          aria-hidden
          data-slot="popup-arrow"
          className={cn(
            'absolute -z-10 size-3 rotate-45 border-inherit bg-inherit',
            'group-data-[placement=top]/popup:-bottom-1.75 group-data-[placement=top]/popup:left-(--arrow) group-data-[placement=top]/popup:-translate-x-1/2 group-data-[placement=top]/popup:border-r group-data-[placement=top]/popup:border-b',
            'group-data-[placement=bottom]/popup:-top-1.75 group-data-[placement=bottom]/popup:left-(--arrow) group-data-[placement=bottom]/popup:-translate-x-1/2 group-data-[placement=bottom]/popup:border-t group-data-[placement=bottom]/popup:border-l',
            'group-data-[placement=left]/popup:top-(--arrow) group-data-[placement=left]/popup:-right-1.75 group-data-[placement=left]/popup:-translate-y-1/2 group-data-[placement=left]/popup:border-t group-data-[placement=left]/popup:border-r',
            'group-data-[placement=right]/popup:top-(--arrow) group-data-[placement=right]/popup:-left-1.75 group-data-[placement=right]/popup:-translate-y-1/2 group-data-[placement=right]/popup:border-b group-data-[placement=right]/popup:border-l',
          )}
        />
      )}

      {children}

      {onClose && (
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-1.5 right-1.5 grid size-7 cursor-pointer place-items-center rounded-md outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  )
}
