'use client'

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/utils'
import { useMapContext } from '@/registry/map/context'
import type { LngLat, OverlayOptions } from '@/registry/map/engine'
import { MarkerContext, type MarkerPart } from '@/registry/map/marker-context'
import { reveal } from '@/registry/map/reveal'
import { useOverlay } from '@/registry/map/use-overlay'

interface MapMarkerBaseProps extends OverlayOptions {
  at: LngLat
  className?: string
  /** `MarkerContent`, `MarkerLabel`, `MarkerPopup` and `MarkerTooltip`. */
  children?: ReactNode
}

interface ActionMarkerProps extends MapMarkerBaseProps {
  /** Accessible name. Required when the marker has an action. */
  label: string
  onClick?: () => void
  /**
   * Lets people move the marker by dragging, with the arrow keys, or by activating it
   * and then clicking a place. The last one needs a marker without `onClick` and popup.
   */
  draggable?: boolean
  onDragEnd?: (at: LngLat) => void
}

interface StaticMarkerProps extends MapMarkerBaseProps {
  /** Accessible name. Required with a popup. Without it the marker is decorative and hidden from screen readers. */
  label?: string
  onClick?: undefined
  draggable?: false
  onDragEnd?: undefined
}

export type MapMarkerProps = ActionMarkerProps | StaticMarkerProps

interface Drag {
  pointer: [x: number, y: number]
  origin: [x: number, y: number]
  from: LngLat
  moved: boolean
}

const KEY_STEP = 10
const DRAG_THRESHOLD = 3

const ARROWS: Record<string, [x: number, y: number]> = {
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
}

export function MapMarker({
  at,
  label,
  onClick,
  draggable = false,
  onDragEnd,
  anchor = 'center',
  offset,
  className,
  children,
}: MapMarkerProps) {
  const { map, getContainer } = useMapContext()
  const { overlay, anchorRef, atRef, move } = useOverlay('map-marker', at, { anchor, offset })

  const helpId = useId()
  const dragRef = useRef<Drag | null>(null)
  const draggedRef = useRef(false)
  const [trigger, setTrigger] = useState<HTMLElement | null>(null)
  const [parts, setParts] = useState<Partial<Record<MarkerPart, string>>>({})
  const [open, setOpen] = useState(false)
  const [hinted, setHinted] = useState(false)
  const [picked, setPicked] = useState(false)
  const [message, setMessage] = useState('')

  const interactive = Boolean(onClick || draggable || parts.popup)
  const raised = open || hinted || picked

  const register = useCallback((part: MarkerPart, id: string) => {
    setParts((current) => ({ ...current, [part]: id }))

    return () => setParts((current) => ({ ...current, [part]: undefined }))
  }, [])

  const context = useMemo(
    () => ({ label, trigger, open, hinted, setOpen, register }),
    [label, trigger, open, hinted, register],
  )

  const place = useCallback(
    (next: LngLat) => {
      move(next)
      setMessage(`Moved to ${next[1].toFixed(4)}, ${next[0].toFixed(4)}`)
      onDragEnd?.(next)
    },
    [move, onDragEnd],
  )

  useEffect(() => {
    overlay?.toggleAttribute('data-raised', raised)
  }, [overlay, raised])

  useEffect(() => {
    if (!picked || !map) return

    return map.onClick((next) => {
      setPicked(false)
      place(next)
    })
  }, [picked, map, place])

  const revealTrigger = () => {
    const container = getContainer()

    if (map && container && trigger) reveal(map, container, trigger)
  }

  const isOnTrigger = (event: SyntheticEvent) => trigger?.contains(event.target as Node)

  const stopOnTrigger = (event: SyntheticEvent) => {
    if (isOnTrigger(event)) event.stopPropagation()
  }

  const handleClick = (event: SyntheticEvent) => {
    if (!isOnTrigger(event)) return

    if (draggedRef.current) {
      draggedRef.current = false

      return
    }

    onClick?.()

    if (parts.popup) setOpen(!open)
    else if (draggable && !onClick) setPicked(!picked)
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && (picked || hinted)) {
      setPicked(false)
      setHinted(false)
      event.stopPropagation()

      return
    }

    const step = ARROWS[event.key]

    if (!map || !draggable || !step) return

    const [x, y] = map.project(atRef.current)

    event.preventDefault()
    event.stopPropagation()
    place(map.unproject([x + step[0], y + step[1]]))
    requestAnimationFrame(revealTrigger)
  }

  const handlePointerDown = (event: PointerEvent) => {
    if (!isOnTrigger(event)) return

    event.stopPropagation()
    draggedRef.current = false

    if (!map || event.button !== 0) return

    trigger?.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointer: [event.clientX, event.clientY],
      origin: map.project(atRef.current),
      from: atRef.current,
      moved: false,
    }
  }

  const handlePointerMove = (event: PointerEvent) => {
    const drag = dragRef.current

    if (!map || !drag) return

    const x = event.clientX - drag.pointer[0]
    const y = event.clientY - drag.pointer[1]

    if (!drag.moved && Math.hypot(x, y) < DRAG_THRESHOLD) return

    drag.moved = true
    move(map.unproject([drag.origin[0] + x, drag.origin[1] + y]))
  }

  const handlePointerUp = () => {
    const drag = dragRef.current
    dragRef.current = null

    if (!drag?.moved) return

    draggedRef.current = true
    place(atRef.current)
  }

  const handlePointerCancel = () => {
    if (dragRef.current) move(dragRef.current.from)

    dragRef.current = null
  }

  const describedBy = [parts.tooltip, draggable && helpId].filter(Boolean).join(' ') || undefined

  const pin = !parts.content && (
    <span className="size-4 rounded-full border-2 border-background bg-primary shadow-md ring-1 ring-foreground/30" />
  )

  const shape = cn('relative grid min-h-6 min-w-6 place-items-center', className)

  return (
    <MarkerContext value={context}>
      <span ref={anchorRef} hidden />

      {overlay &&
        createPortal(
          <div
            role="presentation"
            onMouseEnter={() => setHinted(true)}
            onMouseLeave={() => setHinted(false)}
            onFocus={(event) => {
              if (event.target.matches(':focus-visible')) setHinted(true)
            }}
            onBlur={() => setHinted(false)}
            onClick={handleClick}
            {...(draggable && {
              onMouseDown: stopOnTrigger,
              onTouchStart: stopOnTrigger,
              onPointerDown: handlePointerDown,
              onPointerMove: handlePointerMove,
              onPointerUp: handlePointerUp,
              onPointerCancel: handlePointerCancel,
            })}
          >
            {interactive ? (
              <button
                ref={setTrigger}
                type="button"
                aria-label={label}
                aria-describedby={describedBy}
                aria-haspopup={parts.popup ? 'dialog' : undefined}
                aria-expanded={parts.popup ? open : undefined}
                aria-controls={open ? parts.popup : undefined}
                aria-pressed={draggable && !onClick && !parts.popup ? picked : undefined}
                data-draggable={draggable}
                onKeyDown={handleKeyDown}
                onFocus={(event) => {
                  if (event.target.matches(':focus-visible')) revealTrigger()
                }}
                className={cn(
                  shape,
                  'cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  'aria-pressed:ring-3 aria-pressed:ring-ring data-[draggable=true]:cursor-grab data-[draggable=true]:touch-none data-[draggable=true]:active:cursor-grabbing',
                )}
              >
                {pin}
              </button>
            ) : (
              <div
                ref={setTrigger}
                role={label ? 'img' : undefined}
                aria-label={label}
                aria-describedby={label ? describedBy : undefined}
                aria-hidden={label ? undefined : true}
                className={shape}
              >
                {pin}
              </div>
            )}

            {children}

            {draggable && (
              <>
                <span id={helpId} hidden>
                  {onClick || parts.popup
                    ? 'Use the arrow keys to move this marker.'
                    : 'Use the arrow keys to move this marker, or activate it and click a place on the map.'}
                </span>

                <output className="sr-only">{message}</output>
              </>
            )}
          </div>,
          overlay,
        )}
    </MarkerContext>
  )
}
