import { useEffect, useRef } from 'react'

import { useMapContext } from '@/registry/map/context'
import type { LayerEvents, LayerHandle, MapInstance } from '@/registry/map/engine'
import { readToken } from '@/registry/map/token'

export type ReadColor = (color: string) => string

interface LayerOptions<Data, Style> extends LayerEvents {
  /** Must be stable: define it outside of the component. */
  create: (map: MapInstance, events?: LayerEvents) => LayerHandle<Data, Style>
  data: Data
  /** Must be memoized. It runs again when the theme changes. */
  style: (read: ReadColor) => Style
  /** Draws the layer above the others of the same kind. */
  front?: boolean
}

/** Draws a layer once and updates it in place when its data, style or theme changes. */
export function useLayer<Data, Style>({
  create,
  data,
  style,
  front = false,
  onClick,
  onHover,
}: LayerOptions<Data, Style>) {
  const { map, theme, getContainer } = useMapContext()

  const handleRef = useRef<LayerHandle<Data, Style>>(null)
  const eventsRef = useRef<LayerEvents>({})
  const interactive = Boolean(onClick || onHover)

  useEffect(() => {
    eventsRef.current = { onClick, onHover }
  })

  useEffect(() => {
    if (!map) return

    const handle = create(
      map,
      interactive
        ? {
            onClick: (...args) => eventsRef.current.onClick?.(...args),
            onHover: (...args) => eventsRef.current.onHover?.(...args),
          }
        : undefined,
    )

    handleRef.current = handle

    return () => {
      handleRef.current = null
      handle.remove()
    }
  }, [map, create, interactive])

  useEffect(() => {
    const colors: Record<string, string> = {}
    const scope = getContainer() ?? undefined

    handleRef.current?.update(
      data,
      style((color) => (colors[color] ??= readToken(color, scope))),
    )
  }, [map, create, interactive, theme, data, style, getContainer])

  useEffect(() => {
    if (front) handleRef.current?.toFront()
  }, [map, create, interactive, front])
}
