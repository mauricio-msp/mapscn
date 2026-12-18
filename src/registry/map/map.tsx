'use client'

import { Info } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { mapEngine } from '@/lib/map-engine'
import { cn } from '@/lib/utils'
import { MapContext } from '@/registry/map/context'
import type {
  BlockedGesture,
  LngLat,
  MapEngine,
  MapInstance,
  Theme,
  Viewport,
} from '@/registry/map/engine'
import { sortOverlays } from '@/registry/map/overlay-order'
import { useDocumentTheme } from '@/registry/map/use-document-theme'

export interface MapProps extends Omit<
  ComponentProps<'section'>,
  'aria-label' | 'onClick' | 'role'
> {
  /** Accessible name of the map region. */
  label: string
  /** Initial center. Use `viewport` to control it. */
  center?: LngLat
  /** Initial zoom, in the 512px tile scale. Use `viewport` to control it. */
  zoom?: number
  /** Controlled viewport. The map leads during a gesture and reports each frame. */
  viewport?: Viewport
  onViewportChange?: (viewport: Viewport) => void
  /** Overrides `@/lib/map-engine`. Create it outside of render, since a new object remounts the map. */
  engine?: MapEngine
  /** Defaults to the `dark` class or `data-theme` attribute of the page. */
  theme?: Theme
  /** Removes the basemap and keeps only your data. */
  blank?: boolean
  /** `globe` only works in engines that have `setProjection`. The others stay flat. */
  projection?: 'mercator' | 'globe'
  /** Shows the loading state on top of the map. */
  loading?: boolean
  interactive?: boolean
  /**
   * `greedy` zooms with the wheel and pans with one finger. `cooperative` needs Ctrl or Cmd and two fingers.
   * By default a mouse gets `greedy` and a touch screen gets `cooperative`.
   */
  gestures?: 'cooperative' | 'greedy'
  onClick?: (at: LngLat) => void
  children?: ReactNode
}

interface Mounted {
  map: MapInstance
  native: unknown
  engineName: string
  theme: Theme
  credited: boolean
}

interface Pose {
  pitch: number
  bearing: number
}

const PAN_STEP = 100
const HINT_DURATION = 1500

const ARROWS: Record<string, [x: number, y: number]> = {
  ArrowUp: [0, -PAN_STEP],
  ArrowDown: [0, PAN_STEP],
  ArrowLeft: [-PAN_STEP, 0],
  ArrowRight: [PAN_STEP, 0],
}

const ZOOM_KEYS: Record<string, number> = { '+': 1, '=': 1, '-': -1, _: -1 }

const keyOf = ({ center, zoom }: Viewport) =>
  [...center, zoom].map((value) => value.toFixed(6)).join()

export function Map({
  label,
  center = [0, 0],
  zoom = 1,
  viewport,
  onViewportChange,
  engine = mapEngine,
  theme: themeProp,
  blank = false,
  projection = 'mercator',
  loading = false,
  interactive = true,
  gestures,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: MapProps) {
  const documentTheme = useDocumentTheme()
  const theme = themeProp ?? documentTheme

  const regionRef = useRef<HTMLElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const childrenRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<Viewport>(viewport ?? { center, zoom })
  const poseRef = useRef<Pose | null>(null)
  const themeRef = useRef(theme)
  const appliedThemeRef = useRef(theme)
  const emittedRef = useRef(new Set<string>())
  const closePopupRef = useRef<(() => void) | null>(null)
  const handlersRef = useRef({ onClick, onViewportChange })
  const anchorsRef = useRef(new globalThis.Map<HTMLElement, HTMLElement>())

  const [visible, setVisible] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [failure, setFailure] = useState<{ engine: MapEngine; attempt: number } | null>(null)
  const [mounted, setMounted] = useState<Mounted | null>(null)
  const [settled, setSettled] = useState<string[]>([])
  const [creditsOpen, setCreditsOpen] = useState(true)
  const [hint, setHint] = useState<{ text: string; shown: boolean }>({ text: '', shown: false })

  const map = mounted?.map ?? null
  const failed = failure?.engine === engine && failure.attempt === attempt

  if (mounted && !mounted.map.setTheme && mounted.theme !== theme) {
    setMounted(null)
    setAttempt(attempt + 1)
  }

  useEffect(() => {
    handlersRef.current = { onClick, onViewportChange }
    themeRef.current = theme
  })

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true)
      },
      { rootMargin: '200px' },
    )

    observer.observe(regionRef.current!)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return

    let cancelled = false
    let current: MapInstance | null = null

    const mount = async () => {
      const mountTheme = themeRef.current

      try {
        const result = await engine.mount(surfaceRef.current!, {
          ...viewportRef.current,
          theme: mountTheme,
          basemap: blank ? 'blank' : 'default',
          interactive,
          gestures:
            gestures ?? (window.matchMedia('(pointer: coarse)').matches ? 'cooperative' : 'greedy'),
        })

        if (cancelled) {
          result.map.destroy()

          return
        }

        current = result.map
        appliedThemeRef.current = mountTheme

        if (poseRef.current) {
          current.camera3d?.setPitch(poseRef.current.pitch)
          current.camera3d?.setBearing(poseRef.current.bearing)
        }

        const credits = surfaceRef.current!.querySelector('[data-slot=map-attribution]')

        setMounted({
          ...result,
          engineName: engine.name,
          theme: mountTheme,
          credited: Boolean(credits && (!blank || credits.textContent)),
        })
      } catch (error) {
        if (cancelled) return

        console.error(error)
        setFailure({ engine, attempt })
      }
    }

    void mount()

    return () => {
      cancelled = true

      if (!current) return

      viewportRef.current = current.getViewport()

      if (current.camera3d) {
        poseRef.current = {
          pitch: current.camera3d.getPitch(),
          bearing: current.camera3d.getBearing(),
        }
      }

      setMounted(null)
      current.destroy()
    }
  }, [visible, engine, blank, interactive, gestures, attempt])

  useEffect(() => map?.setProjection?.(projection), [map, projection])

  useEffect(() => {
    if (!map?.setTheme || appliedThemeRef.current === theme) return

    appliedThemeRef.current = theme
    map.setTheme(theme)
  }, [map, theme])

  useEffect(() => {
    if (!map) return

    const emitted = emittedRef.current
    let frame = 0

    const emit = () => {
      frame = 0

      const next = map.getViewport()
      emitted.add(keyOf(next))
      handlersRef.current.onViewportChange?.(next)
    }

    const stopMove = map.onMove(() => {
      if (!handlersRef.current.onViewportChange) return

      frame ||= requestAnimationFrame(emit)
    })

    const stopMoveEnd = map.onMoveEnd(() => {
      const last = keyOf(map.getViewport())
      const past = [...emitted].filter((key) => key !== last)

      emitted.add(last)
      if (past.length) setSettled(past)
    })

    const stopClick = map.onClick((at) => handlersRef.current.onClick?.(at))

    let hide: ReturnType<typeof setTimeout>

    const stopBlocked = map.onGestureBlocked?.((gesture) => {
      clearTimeout(hide)
      setHint({ text: hintFor(gesture), shown: true })
      hide = setTimeout(() => setHint((last) => ({ ...last, shown: false })), HINT_DURATION)
    })

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(hide)
      emitted.clear()
      stopMove()
      stopMoveEnd()
      stopClick()
      stopBlocked?.()
    }
  }, [map])

  const [lng, lat] = viewport?.center ?? []
  const controlledZoom = viewport?.zoom

  useEffect(() => {
    if (!map || lng === undefined || lat === undefined || controlledZoom === undefined) return

    const next: Viewport = { center: [lng, lat], zoom: controlledZoom }
    const key = keyOf(next)

    if (emittedRef.current.has(key) || key === keyOf(map.getViewport())) return

    map.setViewport(next)
  }, [map, lng, lat, controlledZoom])

  useEffect(() => settled.forEach((key) => emittedRef.current.delete(key)), [settled])

  const sort = useCallback(() => sortOverlays(anchorsRef.current), [])

  useEffect(() => {
    const observer = new MutationObserver(sort)

    observer.observe(childrenRef.current!, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [sort])

  const trackOverlay = useCallback(
    (anchor: HTMLElement, overlay: HTMLElement) => {
      const anchors = anchorsRef.current
      anchors.set(anchor, overlay)
      queueMicrotask(sort)

      return () => void anchors.delete(anchor)
    },
    [sort],
  )

  const claimPopup = useCallback((close: () => void) => {
    closePopupRef.current?.()
    closePopupRef.current = close

    return () => {
      if (closePopupRef.current === close) closePopupRef.current = null
    }
  }, [])

  const context = useMemo(
    () => ({
      map,
      native: mounted?.native ?? null,
      engineName: mounted?.engineName ?? null,
      theme,
      getContainer: () => regionRef.current,
      claimPopup,
      trackOverlay,
    }),
    [map, mounted, theme, claimPopup, trackOverlay],
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)

    const modified = event.ctrlKey || event.metaKey || event.altKey

    if (!map || !interactive || modified || event.defaultPrevented) return

    if (event.target !== event.currentTarget) return

    const pan = ARROWS[event.key]
    const zoomBy = ZOOM_KEYS[event.key]

    if (pan) {
      const { clientWidth, clientHeight } = event.currentTarget

      map.setViewport(
        { center: map.unproject([clientWidth / 2 + pan[0], clientHeight / 2 + pan[1]]) },
        { animate: true },
      )
    } else if (zoomBy) {
      map.setViewport({ zoom: map.getViewport().zoom + zoomBy }, { animate: true })
    } else {
      return
    }

    event.preventDefault()
  }

  const busy = loading || (!map && !failed)

  return (
    <section
      {...props}
      ref={regionRef}
      aria-label={label}
      aria-busy={busy}
      tabIndex={interactive ? 0 : undefined}
      data-slot="map"
      data-engine={mounted?.engineName}
      onKeyDown={handleKeyDown}
      className={cn(
        'relative isolate size-full min-h-60 overflow-hidden bg-muted text-foreground outline-none',
        'after:pointer-events-none after:absolute after:inset-0 after:z-30 after:rounded-[inherit]',
        'focus-visible:after:ring-3 focus-visible:after:ring-ring focus-visible:after:ring-inset',
        className,
      )}
    >
      <div
        ref={surfaceRef}
        data-slot="map-surface"
        data-ready={Boolean(map)}
        data-credits={creditsOpen ? 'open' : 'closed'}
        className={cn(
          'absolute inset-0 isolate transition-opacity duration-500 data-[ready=false]:opacity-0 motion-reduce:transition-none',
          '**:data-[slot=map-attribution]:m-2! **:data-[slot=map-attribution]:rounded-md! **:data-[slot=map-attribution]:py-0.5! **:data-[slot=map-attribution]:pr-7! **:data-[slot=map-attribution]:pl-2! **:data-[slot=map-attribution]:bg-white! **:data-[slot=map-attribution]:text-neutral-700!',
          '**:data-[slot=map-attribution]:[clip-path:inset(0)]! **:data-[slot=map-attribution]:transition-[clip-path,visibility]! **:data-[slot=map-attribution]:duration-300! motion-reduce:**:data-[slot=map-attribution]:transition-none!',
          'data-[credits=closed]:**:data-[slot=map-attribution]:invisible! data-[credits=closed]:**:data-[slot=map-attribution]:[clip-path:inset(0_0_0_100%)]!',
          '[&_[data-slot=map-attribution]_a]:text-neutral-900! [&_[data-slot=map-attribution]_a]:underline!',
        )}
      />

      {mounted?.credited && (
        <button
          type="button"
          aria-label="Map credits"
          aria-expanded={creditsOpen}
          onClick={() => setCreditsOpen(!creditsOpen)}
          className="absolute right-2 bottom-2 z-10 grid size-6 cursor-pointer place-items-center rounded-md bg-white text-neutral-700 outline-none transition-colors hover:text-neutral-950 focus-visible:ring-3 focus-visible:ring-ring aria-[expanded=false]:bg-background aria-[expanded=false]:text-foreground"
        >
          <Info aria-hidden className="size-3.5" />
        </button>
      )}

      <MapContext value={context}>
        <div ref={childrenRef} className="contents">
          {children}
        </div>
      </MapContext>

      <div
        aria-hidden
        data-slot="map-hint"
        data-shown={hint.shown}
        className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-black/60 p-4 text-center text-base font-medium text-white opacity-0 transition-opacity data-[shown=true]:opacity-100 motion-reduce:transition-none"
      >
        {hint.text}
      </div>

      {busy && (
        <div
          data-slot="map-loading"
          className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-muted/80 text-sm text-foreground"
        >
          Loading map
        </div>
      )}

      {failed && (
        <div
          role="alert"
          data-slot="map-error"
          className="absolute inset-0 z-20 grid place-content-center justify-items-center gap-3 bg-muted p-4 text-center text-sm"
        >
          <p>The map could not be loaded.</p>

          <button
            type="button"
            onClick={() => setAttempt((count) => count + 1)}
            className="h-9 rounded-md border border-foreground/60 bg-background px-3 font-medium outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring"
          >
            Try again
          </button>
        </div>
      )}
    </section>
  )
}

function hintFor(gesture: BlockedGesture) {
  if (gesture === 'touch') return 'Use two fingers to move the map'

  return navigator.userAgent.includes('Mac')
    ? 'Use ⌘ and scroll to zoom the map'
    : 'Use Ctrl and scroll to zoom the map'
}
