import type { Feature, FeatureCollection } from 'geojson'

import type {
  LayerEvents,
  LayerHandle,
  LineStyle,
  LngLat,
  MapEngine,
  OverlayOptions,
  Viewport,
  ViewportOptions,
} from '@/registry/map/engine'
import { prefersReducedMotion } from '@/registry/map/motion'
import { anchorOverlay, saveOverlay } from '@/registry/map/overlay'

export interface GoogleOptions {
  /** Browser key. Restrict it to your domains in the Google Cloud console. */
  apiKey: string | undefined
  /** Cloud map ID, for cloud-based map styles. */
  mapId?: string
  /** Vector maps can tilt and rotate. Without WebGL, Google falls back to raster. Defaults to `true`. */
  vector?: boolean
}

type World = [x: number, y: number]

const ZOOM_OFFSET = 1
const TILE_SIZE = 256
const ANIMATION = 300
const RESET = 600
const FLIGHT = 2000
const BLANK_TYPE = 'anymap-blank'
const REJECTED = 'Google Maps rejected the API key. Fix it and reload the page.'

const authFailures = new Set<() => void>()
let loading: Promise<unknown> | null = null
let rejected = false

function load(key: string) {
  loading ??= (async () => {
    const { importLibrary, setOptions } = await import('@googlemaps/js-api-loader')

    Object.assign(window, {
      gm_authFailure() {
        rejected = true
        authFailures.forEach((fail) => fail())
      },
    })
    setOptions({ key, v: 'weekly' })

    await Promise.all([importLibrary('core'), importLibrary('maps')])
  })().catch((error) => {
    loading = null

    throw error
  })

  return loading
}

const toLiteral = ([lng, lat]: LngLat) => ({ lng, lat })

const fromLatLng = (at: google.maps.LatLng): LngLat => [at.lng(), at.lat()]

function toWorld([lng, lat]: LngLat): World {
  const sine = Math.sin((lat * Math.PI) / 180)

  return [
    TILE_SIZE * (0.5 + lng / 360),
    TILE_SIZE * (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)),
  ]
}

function fromWorld([x, y]: World): LngLat {
  const angle = Math.PI * (1 - (2 * y) / TILE_SIZE)

  return [(x / TILE_SIZE - 0.5) * 360, (Math.atan(Math.sinh(angle)) * 180) / Math.PI]
}

function toPolyline({ color, width, opacity = 1, dash }: LineStyle): google.maps.PolylineOptions {
  return {
    strokeColor: color,
    strokeWeight: width,
    strokeOpacity: dash ? 0 : opacity,
    icons: dash
      ? [
          {
            icon: {
              path: `M 0 0 V ${dash[0]}`,
              scale: 1,
              strokeColor: color,
              strokeWeight: width,
              strokeOpacity: opacity,
            },
            offset: '0',
            repeat: `${dash[0] + dash[1]}px`,
          },
        ]
      : [],
  }
}

export function google({
  apiKey,
  mapId,
  vector = true,
}: GoogleOptions): MapEngine<google.maps.Map> {
  return {
    name: 'google',

    async mount(el, { center, zoom, theme, interactive, basemap, gestures }) {
      if (!apiKey) throw new Error('Google Maps needs an API key.')

      await load(apiKey)

      if (rejected) throw new Error(REJECTED)

      const { maps } = window.google

      const root = document.createElement('div')
      root.style.cssText = 'position:absolute;inset:0'
      el.append(root)

      const native = new maps.Map(root, {
        center: toLiteral(center),
        zoom: zoom + ZOOM_OFFSET,
        mapId,
        colorScheme: theme === 'dark' ? maps.ColorScheme.DARK : maps.ColorScheme.LIGHT,
        renderingType: vector ? maps.RenderingType.VECTOR : maps.RenderingType.RASTER,
        isFractionalZoomEnabled: true,
        disableDefaultUI: true,
        keyboardShortcuts: false,
        clickableIcons: false,
        disableDoubleClickZoom: !interactive,
        gestureHandling: interactive ? gestures : 'none',
      })

      if (basemap === 'blank') {
        native.mapTypes.set(BLANK_TYPE, {
          name: 'Blank',
          alt: null,
          maxZoom: 22,
          minZoom: 0,
          projection: null,
          radius: 6378137,
          tileSize: new maps.Size(TILE_SIZE, TILE_SIZE),
          getTile: () => document.createElement('div'),
          releaseTile: () => {},
        })
        native.setMapTypeId(BLANK_TYPE)
      }

      const overlays = new Map<HTMLElement, LngLat>()
      const clicks = new Set<(at: LngLat) => void>()
      const own = new Set<google.maps.MapsEventListener>()
      const stage = new maps.OverlayView()
      let destroyed = false
      let frame = 0
      let animating = false
      let sequence = 0

      const position = (overlay: HTMLElement, at: LngLat) => {
        const point = stage.getProjection()?.fromLatLngToDivPixel(toLiteral(at))

        if (point) overlay.style.transform = `translate(${point.x}px, ${point.y}px)`
      }

      const destroy = () => {
        if (destroyed) return

        destroyed = true
        cancelAnimationFrame(frame)
        clicks.clear()
        own.forEach((listener) => listener.remove())
        stage.setMap(null)
        root.remove()
      }

      await new Promise<void>((resolve, reject) => {
        const fail = () => {
          authFailures.delete(fail)
          destroy()
          reject(new Error(REJECTED))
        }

        authFailures.add(fail)

        let drawn = false
        let loaded = false

        const settle = () => {
          if (!drawn || !loaded) return

          authFailures.delete(fail)
          resolve()
        }

        stage.onAdd = () => {
          const pane = stage.getPanes()?.overlayMouseTarget

          overlays.forEach((_, overlay) => pane?.append(overlay))
        }

        stage.draw = () => {
          overlays.forEach((at, overlay) => position(overlay, at))
          drawn = true
          settle()
        }

        stage.onRemove = () => {}
        stage.setMap(native)

        maps.event.addListenerOnce(native, 'tilesloaded', () => {
          loaded = true
          settle()
        })
      })

      const stopAnimation = () => {
        cancelAnimationFrame(frame)
        animating = false
      }

      own.add(
        native.addListener('click', ({ latLng }: google.maps.MapMouseEvent) => {
          if (latLng) clicks.forEach((cb) => cb(fromLatLng(latLng)))
        }),
      )

      own.add(native.addListener('dragstart', stopAnimation))

      const getViewport = (): Viewport => ({
        center: fromLatLng(native.getCenter()!),
        zoom: native.getZoom()! - ZOOM_OFFSET,
      })

      const moveTo = (next: Viewport) =>
        native.moveCamera({ center: toLiteral(next.center), zoom: next.zoom + ZOOM_OFFSET })

      const animateFor = (duration: number, draw: (progress: number) => void) => {
        const start = performance.now()

        const step = (now: number) => {
          const progress = Math.min(1, Math.max(0, (now - start) / duration))

          if (progress < 1) frame = requestAnimationFrame(step)
          else animating = false

          draw(1 - (1 - progress) ** 3)
        }

        animating = true
        frame = requestAnimationFrame(step)
      }

      const setViewport = (
        next: Partial<Viewport>,
        animate: ViewportOptions['animate'] = false,
      ) => {
        stopAnimation()

        const from = getViewport()
        const to = { ...from, ...next }

        if (!animate || prefersReducedMotion()) {
          moveTo(to)

          return
        }

        const rise = to.zoom - from.zoom

        animateFor(animate === 'fly' ? FLIGHT : ANIMATION, (eased) => {
          const share =
            Math.abs(rise) < 0.01 ? eased : (1 - 2 ** (-rise * eased)) / (1 - 2 ** -rise)
          const mix = (a: number, b: number) => a + (b - a) * share

          moveTo({
            center: [mix(from.center[0], to.center[0]), mix(from.center[1], to.center[1])],
            zoom: from.zoom + rise * eased,
          })
        })
      }

      const isFlat = () => !native.getTilt() && !native.getHeading()

      const scale = () => 2 ** native.getZoom()!

      const project = (at: LngLat): [number, number] => {
        if (!isFlat()) {
          const point = stage.getProjection().fromLatLngToContainerPixel(toLiteral(at))

          return point ? [point.x, point.y] : [Number.NaN, Number.NaN]
        }

        const [x, y] = toWorld(at)
        const [centerX, centerY] = toWorld(getViewport().center)

        return [
          root.clientWidth / 2 + (x - centerX) * scale(),
          root.clientHeight / 2 + (y - centerY) * scale(),
        ]
      }

      const unproject = ([x, y]: [number, number]): LngLat => {
        if (!isFlat()) {
          const at = stage.getProjection().fromContainerPixelToLatLng(new maps.Point(x, y))

          return at ? fromLatLng(at) : getViewport().center
        }

        const [centerX, centerY] = toWorld(getViewport().center)

        return fromWorld([
          centerX + (x - root.clientWidth / 2) / scale(),
          centerY + (y - root.clientHeight / 2) / scale(),
        ])
      }

      const listen = (types: string[], cb: () => void) => {
        const listeners = types.map((type) => native.addListener(type, cb))
        listeners.forEach((listener) => own.add(listener))

        return () =>
          listeners.forEach((listener) => {
            listener.remove()
            own.delete(listener)
          })
      }

      const addLayer = <Data, Style>(
        band: number,
        layer: google.maps.Polyline | google.maps.Data,
        apply: (data: Data, style: Style, zIndex: number) => void,
        initial: [Data, Style],
        featureAt: (event: google.maps.Data.MouseEvent) => Feature,
        events?: LayerEvents,
      ): LayerHandle<Data, Style> => {
        const nextIndex = () => band * 1_000_000 + sequence++

        let current = initial
        let zIndex = nextIndex()

        apply(...current, zIndex)
        layer.setMap(native)

        if (events) {
          layer.addListener('click', (event: google.maps.Data.MouseEvent) => {
            const at = fromLatLng(event.latLng!)

            events.onClick?.(featureAt(event), at)
            clicks.forEach((cb) => cb(at))
          })
          layer.addListener('mousemove', (event: google.maps.Data.MouseEvent) =>
            events.onHover?.(featureAt(event), fromLatLng(event.latLng!)),
          )
          layer.addListener('mouseout', () => events.onHover?.(null, null))
        }

        return {
          update(data, style) {
            if (destroyed) return

            current = [data, style]
            apply(...current, zIndex)
          },

          toFront() {
            if (destroyed) return

            zIndex = nextIndex()
            apply(...current, zIndex)
          },

          remove() {
            maps.event.clearInstanceListeners(layer)
            layer.setMap(null)
          },
        }
      }

      const addFeatures = <Style>(
        band: number,
        data: FeatureCollection,
        style: (feature: Feature) => Style,
        toOptions: (style: Style) => google.maps.Data.StyleOptions,
        events?: LayerEvents,
      ) => {
        const layer = new maps.Data()

        let current: FeatureCollection | null = null

        const featureOf = (feature: google.maps.Data.Feature) =>
          current!.features[Number(feature.getProperty('index'))]

        return addLayer<FeatureCollection, (feature: Feature) => Style>(
          band,
          layer,
          (nextData, nextStyle, zIndex) => {
            if (nextData !== current) {
              const stale: google.maps.Data.Feature[] = []
              layer.forEach((feature) => stale.push(feature))
              stale.forEach((feature) => layer.remove(feature))

              current = nextData
              layer.addGeoJson({
                type: 'FeatureCollection',
                features: nextData.features.map(({ geometry }, index) => ({
                  type: 'Feature',
                  geometry,
                  properties: { index },
                })),
              })
            }

            layer.setStyle((feature) => ({
              ...toOptions(nextStyle(featureOf(feature))),
              clickable: Boolean(events),
              zIndex,
            }))
          },
          [data, style],
          (event) => featureOf(event.feature),
          events,
        )
      }

      const region = root.querySelector('[role=region]')
      region?.removeAttribute('role')
      region?.removeAttribute('aria-label')
      region?.removeAttribute('aria-roledescription')

      const canTilt = native.getRenderingType() === maps.RenderingType.VECTOR

      return {
        native,

        map: {
          getViewport,

          setViewport: (next, options) => setViewport(next, options?.animate),

          fitBounds([southWest, northEast], padding = 0) {
            const [left, bottom] = toWorld(southWest)
            const [right, top] = toWorld(northEast)

            const fit = Math.min(
              Math.max(1, root.clientWidth - padding * 2) / Math.max(right - left, 1e-9),
              Math.max(1, root.clientHeight - padding * 2) / Math.max(bottom - top, 1e-9),
            )

            setViewport({
              center: fromWorld([(left + right) / 2, (top + bottom) / 2]),
              zoom: Math.min(Math.log2(fit), 22) - ZOOM_OFFSET,
            })
          },

          getBounds() {
            const bounds = isFlat() ? undefined : native.getBounds()

            if (bounds)
              return [fromLatLng(bounds.getSouthWest()), fromLatLng(bounds.getNorthEast())]

            return [unproject([0, root.clientHeight]), unproject([root.clientWidth, 0])]
          },

          project,

          unproject,

          onMove: (cb) =>
            listen(['center_changed', 'zoom_changed', 'heading_changed', 'tilt_changed'], () =>
              cb(),
            ),

          onMoveEnd: (cb) =>
            listen(['idle'], () => {
              if (!animating) cb()
            }),

          onClick(cb) {
            clicks.add(cb)

            return () => void clicks.delete(cb)
          },

          addOverlay(overlay, at, options?: OverlayOptions) {
            const restore = saveOverlay(overlay)

            anchorOverlay(overlay, options)
            overlays.set(overlay, at)
            stage.getPanes()?.overlayMouseTarget.append(overlay)
            maps.OverlayView.preventMapHitsFrom(overlay)
            position(overlay, at)

            return {
              move(next) {
                if (destroyed) return

                overlays.set(overlay, next)
                position(overlay, next)
              },

              remove() {
                overlays.delete(overlay)
                restore()
              },
            }
          },

          addLine(path, style, events) {
            const line = new maps.Polyline({ clickable: Boolean(events) })

            let current: LngLat[] | null = null

            return addLayer<LngLat[], LineStyle>(
              1,
              line,
              (nextPath, nextStyle, zIndex) => {
                if (nextPath !== current) {
                  current = nextPath
                  line.setPath(nextPath.map(toLiteral))
                }

                line.setOptions({ ...toPolyline(nextStyle), zIndex })
              },
              [path, style],
              () => ({
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: current! },
              }),
              events,
            )
          },

          addShapes: (data, style, events) =>
            addFeatures(
              0,
              data,
              style,
              ({ fill, fillOpacity, stroke, strokeWidth }) => ({
                fillColor: fill,
                fillOpacity,
                strokeColor: stroke,
                strokeWeight: strokeWidth,
              }),
              events,
            ),

          addPoints: (data, style, events) =>
            addFeatures(
              2,
              data,
              style,
              ({ color, radius, opacity = 1 }) => ({
                icon: {
                  path: maps.SymbolPath.CIRCLE,
                  scale: radius,
                  fillColor: color,
                  fillOpacity: opacity,
                  strokeWeight: 0,
                },
              }),
              events,
            ),

          destroy,

          camera3d: canTilt
            ? {
                setPitch: (deg) => native.setTilt(deg),
                setBearing: (deg) => native.setHeading(deg),
                getPitch: () => native.getTilt() ?? 0,
                getBearing: () => native.getHeading() ?? 0,

                reset() {
                  stopAnimation()

                  const tilt = native.getTilt() ?? 0
                  const heading = (((native.getHeading() ?? 0) + 540) % 360) - 180

                  const draw = (eased: number) =>
                    native.moveCamera({ tilt: tilt * (1 - eased), heading: heading * (1 - eased) })

                  if (prefersReducedMotion()) draw(1)
                  else animateFor(RESET, draw)
                },
              }
            : undefined,
        },
      }
    },
  }
}
