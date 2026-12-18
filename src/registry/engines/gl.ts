import type { Feature, FeatureCollection } from 'geojson'

import type {
  Bounds,
  LayerEvents,
  LayerHandle,
  LngLat,
  MapInstance,
  MountOptions,
  Theme,
} from '@/registry/map/engine'
import { prefersReducedMotion } from '@/registry/map/motion'
import { saveOverlay } from '@/registry/map/overlay'

interface Coordinates {
  toArray(): number[]
}

interface PointerEvent {
  lngLat: Coordinates
  features?: { properties: Record<string, unknown> | null }[]
}

type Listener = (event: PointerEvent & { error: Error }) => void

interface Camera {
  center: LngLat
  zoom: number
}

interface GLMarker {
  setLngLat(at: LngLat): GLMarker
  addTo(map: never): GLMarker
  remove(): unknown
}

/** The part of the API that MapLibre and Mapbox still share. */
export interface GLMap {
  on(type: string, listener: Listener): unknown
  on(type: string, layer: string, listener: Listener): unknown
  off(type: string, listener: Listener): unknown
  off(type: string, layer: string, listener: Listener): unknown
  addSource(id: string, source: { type: 'geojson'; data: FeatureCollection }): unknown
  getSource(id: string): { setData(data: FeatureCollection): unknown } | undefined
  removeSource(id: string): unknown
  addLayer(layer: object, before?: string): unknown
  moveLayer(id: string, before?: string): unknown
  removeLayer(id: string): unknown
  setPaintProperty(id: string, key: string, value: unknown): unknown
  setStyle(style: unknown, options: { diff: boolean }): unknown
  getCanvas(): HTMLCanvasElement
  getCenter(): Coordinates
  getZoom(): number
  getBounds(): { toArray(): number[][] }
  easeTo(camera: Partial<Camera> & { pitch?: number; bearing?: number; duration: number }): unknown
  flyTo(camera: Camera & { duration: number }): unknown
  jumpTo(camera: Camera): unknown
  fitBounds(bounds: Bounds, options: { padding: number; animate: boolean }): unknown
  project(at: LngLat): { x: number; y: number }
  unproject(point: [number, number]): Coordinates
  setPitch(deg: number): unknown
  setBearing(deg: number): unknown
  getPitch(): number
  getBearing(): number
  remove(): unknown
}

export interface GLOptions {
  native: GLMap
  root: HTMLElement
  prefix: 'maplibregl' | 'mapboxgl'
  Marker: new (options: {
    element: HTMLElement
    anchor: 'center' | 'bottom'
    offset: [number, number]
    opacityWhenCovered: string
    occludedOpacity: number
  }) => unknown
  styles: Record<Theme, unknown>
  basemap: MountOptions['basemap']
  project: (projection: 'mercator' | 'globe') => void
  projection?: 'mercator' | 'globe'
}

interface Drawing {
  data: FeatureCollection
  source: Feature[]
  layers: { type: 'fill' | 'line' | 'circle' | 'heatmap'; paint: Record<string, unknown> }[]
}

interface Entry {
  id: string
  band: number
  drawing: Drawing
}

export const BLANK_STYLE = { version: 8 as const, sources: {}, layers: [] }

const get = (key: string) => ['get', key]

function withPaint(source: Feature[], paint: (feature: Feature) => object): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: source.map((feature, index) => ({
      ...feature,
      properties: { ...paint(feature), index },
    })),
  }
}

export function createRoot(el: HTMLElement) {
  const root = document.createElement('div')
  root.style.cssText = 'position:absolute;inset:0'
  el.append(root)

  return root
}

export async function createGLInstance({
  native,
  root,
  prefix,
  Marker,
  styles,
  basemap,
  project,
  projection,
}: GLOptions): Promise<MapInstance> {
  const canvas = native.getCanvas()
  canvas.removeAttribute('tabindex')
  canvas.removeAttribute('role')
  canvas.removeAttribute('aria-label')

  const attribution = root.querySelector(`.${prefix}-ctrl-attrib`)
  attribution?.setAttribute('data-slot', 'map-attribution')

  const entries: Entry[] = []
  let nextId = 0
  let ready = false
  let destroyed = false

  const destroy = () => {
    if (destroyed) return

    destroyed = true
    native.remove()
    root.remove()
  }

  const place = (entry: Entry) => {
    const index = entries.findIndex(({ band }) => band > entry.band)
    entries.splice(index < 0 ? entries.length : index, 0, entry)
  }

  const layerAbove = (entry: Entry) => {
    const above = entries[entries.indexOf(entry) + 1]

    return above && `${above.id}-0`
  }

  const draw = (entry: Entry, before?: string) => {
    native.addSource(entry.id, { type: 'geojson', data: entry.drawing.data })

    entry.drawing.layers.forEach(({ type, paint }, index) =>
      native.addLayer(
        {
          id: `${entry.id}-${index}`,
          source: entry.id,
          type,
          paint: Object.fromEntries(Object.entries(paint).filter(([, value]) => value != null)),
          layout: type === 'line' ? { 'line-cap': 'round', 'line-join': 'round' } : {},
        },
        before,
      ),
    )
  }

  const listen = (type: string, listener: Listener, layer?: string) => {
    if (layer) native.on(type, layer, listener)
    else native.on(type, listener)

    return () => {
      if (destroyed) return

      if (layer) native.off(type, layer, listener)
      else native.off(type, listener)
    }
  }

  const positionOf = ({ lngLat }: PointerEvent) => lngLat.toArray() as LngLat

  const addLayer = <Data, Style>(
    band: number,
    render: (data: Data, style: Style) => Drawing,
    data: Data,
    style: Style,
    events?: LayerEvents,
  ): LayerHandle<Data, Style> => {
    const entry: Entry = { id: `anymap-${nextId++}`, band, drawing: render(data, style) }
    place(entry)

    if (ready) draw(entry, layerAbove(entry))

    const target = `${entry.id}-0`

    const featureAt = (event: PointerEvent) =>
      entry.drawing.source[Number(event.features?.[0]?.properties?.index)]

    const unsubscribes = events
      ? [
          listen('click', (event) => events.onClick?.(featureAt(event), positionOf(event)), target),
          listen(
            'mousemove',
            (event) => {
              canvas.style.cursor = 'pointer'
              events.onHover?.(featureAt(event), positionOf(event))
            },
            target,
          ),
          listen(
            'mouseleave',
            () => {
              canvas.style.cursor = ''
              events.onHover?.(null, null)
            },
            target,
          ),
        ]
      : []

    return {
      update(nextData, nextStyle) {
        if (destroyed) return

        entry.drawing = render(nextData, nextStyle)

        if (!ready) return

        native.getSource(entry.id)?.setData(entry.drawing.data)

        entry.drawing.layers.forEach(({ paint }, index) => {
          for (const [key, value] of Object.entries(paint)) {
            native.setPaintProperty(`${entry.id}-${index}`, key, value)
          }
        })
      },

      toFront() {
        if (destroyed) return

        entries.splice(entries.indexOf(entry), 1)
        place(entry)

        if (!ready) return

        const before = layerAbove(entry)

        entry.drawing.layers.forEach((_, index) => native.moveLayer(`${entry.id}-${index}`, before))
      },

      remove() {
        const position = entries.indexOf(entry)

        if (destroyed || position < 0) return

        entries.splice(position, 1)
        unsubscribes.forEach((unsubscribe) => unsubscribe())
        canvas.style.cursor = ''

        if (!ready) return

        entry.drawing.layers.forEach((_, index) => native.removeLayer(`${entry.id}-${index}`))
        native.removeSource(entry.id)
      },
    }
  }

  const getViewport = () => ({
    center: native.getCenter().toArray() as LngLat,
    zoom: native.getZoom(),
  })

  await new Promise<void>((resolve, reject) => {
    const stopErrors = listen('error', ({ error }) => {
      destroy()
      reject(new Error(error.message || 'The map style could not be loaded.', { cause: error }))
    })

    native.on('style.load', () => {
      ready = true
      stopErrors()

      if (projection) project(projection)

      entries.forEach((entry) => draw(entry))
      resolve()
    })
  })

  return {
    getViewport,

    setViewport(next, { animate } = {}) {
      const camera = { ...getViewport(), ...next }

      if (!animate || prefersReducedMotion()) native.jumpTo(camera)
      else if (animate === 'fly') native.flyTo({ ...camera, duration: 2000 })
      else native.easeTo({ ...camera, duration: 300 })
    },

    fitBounds: (bounds, padding = 0) => void native.fitBounds(bounds, { padding, animate: false }),

    getBounds: () => native.getBounds().toArray() as Bounds,

    project(at) {
      const { x, y } = native.project(at)

      return [x, y]
    },

    unproject: (point) => native.unproject(point).toArray() as LngLat,

    onMove: (cb) => listen('move', () => cb()),

    onMoveEnd: (cb) => listen('moveend', () => cb()),

    onClick: (cb) => listen('click', (event) => cb(positionOf(event))),

    addOverlay(overlay, at, { anchor = 'center', offset } = {}) {
      const restore = saveOverlay(overlay)

      const marker = new Marker({
        element: overlay,
        anchor,
        offset: offset ?? [0, 0],
        opacityWhenCovered: '0',
        occludedOpacity: 0,
      }) as GLMarker

      marker.setLngLat(at).addTo(native as never)
      overlay.removeAttribute('aria-label')
      overlay.removeAttribute('role')

      return {
        move(next) {
          if (!destroyed) marker.setLngLat(next)
        },

        remove() {
          marker.remove()
          restore()
        },
      }
    },

    addLine: (path, style, events) =>
      addLayer(
        1,
        (coordinates, { color, width, opacity = 1, dash }) => {
          const source: Feature[] = [
            { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } },
          ]

          return {
            source,
            data: withPaint(source, () => ({})),
            layers: [
              {
                type: 'line',
                paint: {
                  'line-color': color,
                  'line-width': width,
                  'line-opacity': opacity,
                  'line-dasharray': dash?.map((length) => length / width),
                },
              },
            ],
          }
        },
        path,
        style,
        events,
      ),

    addShapes: (data, style, events) =>
      addLayer(
        0,
        ({ features: source }, styleOf) => ({
          source,
          data: withPaint(source, styleOf),
          layers: [
            {
              type: 'fill',
              paint: { 'fill-color': get('fill'), 'fill-opacity': get('fillOpacity') },
            },
            {
              type: 'line',
              paint: { 'line-color': get('stroke'), 'line-width': get('strokeWidth') },
            },
          ],
        }),
        data,
        style,
        events,
      ),

    addPoints: (data, style, events) =>
      addLayer(
        2,
        ({ features: source }, styleOf) => ({
          source,
          data: withPaint(source, (feature) => ({ opacity: 1, ...styleOf(feature) })),
          layers: [
            {
              type: 'circle',
              paint: {
                'circle-color': get('color'),
                'circle-radius': get('radius'),
                'circle-opacity': get('opacity'),
              },
            },
          ],
        }),
        data,
        style,
        events,
      ),

    addHeatmap: (data, style) =>
      addLayer(
        0,
        ({ features: source }, { colors, radius, opacity = 1, weight = () => 1 }) => ({
          source,
          data: withPaint(source, (feature) => ({ weight: weight(feature) })),
          layers: [
            {
              type: 'heatmap',
              paint: {
                'heatmap-weight': get('weight'),
                'heatmap-radius': radius,
                'heatmap-opacity': opacity,
                'heatmap-color': [
                  'interpolate',
                  ['linear'],
                  ['heatmap-density'],
                  0,
                  'rgba(0, 0, 0, 0)',
                  ...colors.flatMap((color, index) => [(index + 1) / colors.length, color]),
                ],
              },
            },
          ],
        }),
        data,
        style,
      ),

    destroy,

    setTheme(next) {
      if (destroyed || basemap === 'blank') return

      ready = false
      native.setStyle(styles[next], { diff: false })
    },

    camera3d: {
      setPitch: (deg) => void native.setPitch(deg),
      setBearing: (deg) => void native.setBearing(deg),
      getPitch: () => native.getPitch(),
      getBearing: () => native.getBearing(),
      reset: () =>
        void native.easeTo({ bearing: 0, pitch: 0, duration: prefersReducedMotion() ? 0 : 600 }),
    },

    setProjection(next) {
      projection = next

      if (ready) project(next)
    },
  }
}
