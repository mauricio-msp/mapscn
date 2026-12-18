import type { Feature, FeatureCollection, LineString } from 'geojson'
import type { GeoJSON, LeafletMouseEvent, Map as LeafletMap, PathOptions, Polyline } from 'leaflet'

import type {
  BlockedGesture,
  LayerEvents,
  LayerHandle,
  LineStyle,
  LngLat,
  MapEngine,
  Theme,
  Viewport,
  ViewportOptions,
} from '@/registry/map/engine'
import { prefersReducedMotion } from '@/registry/map/motion'
import { anchorOverlay, saveOverlay } from '@/registry/map/overlay'

export interface LeafletOptions {
  /** Raster tile URL for the light theme. Defaults to OpenStreetMap, which is not meant for heavy traffic. */
  light?: string
  /** Raster tile URL for the dark theme. Without it, a CSS filter darkens the light tiles. */
  dark?: string
  /** Attribution HTML required by the tile provider. */
  attribution?: string
  /** Highest zoom the provider serves, in its own 256px scale. */
  maxNativeZoom?: number
}

const ZOOM_OFFSET = 1
const BANDS = ['anymap-shapes', 'anymap-lines', 'anymap-points']
const DOTS_PANE = 'anymap-dots'
const DARK_FILTER = 'invert(1) hue-rotate(180deg) brightness(0.95) contrast(0.9)'

const flip = ([lng, lat]: LngLat): [number, number] => [lat, lng]

const unflip = ({ lng, lat }: { lng: number; lat: number }): LngLat => [lng, lat]

const toLine = (coordinates: LngLat[]): Feature<LineString> => ({
  type: 'Feature',
  properties: {},
  geometry: { type: 'LineString', coordinates },
})

const toLinePath = ({ color, width, opacity = 1, dash }: LineStyle): PathOptions => ({
  color,
  weight: width,
  opacity,
  dashArray: dash?.join(' '),
})

export function leaflet({
  light = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  dark,
  attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxNativeZoom = 19,
}: LeafletOptions = {}): MapEngine<LeafletMap> {
  return {
    name: 'leaflet',

    async mount(el, { center, zoom, theme, interactive, basemap, gestures }) {
      const [L] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])

      const root = document.createElement('div')
      root.style.cssText = 'position:absolute;inset:0;background:transparent'
      el.append(root)

      const still = prefersReducedMotion()

      const native = L.map(root, {
        center: flip(center),
        zoom: zoom + ZOOM_OFFSET,
        zoomSnap: 0,
        zoomControl: false,
        keyboard: false,
        dragging: interactive,
        scrollWheelZoom: interactive,
        doubleClickZoom: interactive,
        touchZoom: interactive,
        boxZoom: interactive,
        zoomAnimation: !still,
        inertia: !still,
      })

      native.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')

      native.attributionControl.getContainer()?.setAttribute('data-slot', 'map-attribution')

      const tiles =
        basemap === 'default'
          ? L.tileLayer(light, { attribution, maxNativeZoom, maxZoom: 23 }).addTo(native)
          : null

      const renderers = BANDS.map((pane, index) => {
        native.createPane(pane).style.zIndex = String(410 + index * 10)

        return L.svg({ pane, padding: 0.5 })
      })

      const dotsPane = native.createPane(DOTS_PANE)
      dotsPane.style.zIndex = '429'
      dotsPane.style.pointerEvents = 'none'

      const dotsRenderer = L.canvas({ pane: DOTS_PANE, padding: 0.5 })

      const blocked = new Set<(gesture: BlockedGesture) => void>()

      if (interactive && gestures === 'cooperative') {
        const passive = { capture: true, passive: true }

        root.style.touchAction = 'pan-x pan-y'

        root.addEventListener(
          'wheel',
          (event) => {
            if (event.ctrlKey || event.metaKey) return

            event.stopImmediatePropagation()
            blocked.forEach((cb) => cb('wheel'))
          },
          passive,
        )

        for (const type of ['touchstart', 'touchmove'] as const) {
          root.addEventListener(
            type,
            (event) => {
              if (event.touches.length > 1) return

              event.stopImmediatePropagation()

              if (type === 'touchmove') blocked.forEach((cb) => cb('touch'))
            },
            passive,
          )
        }
      }

      const resize = new ResizeObserver(() => native.invalidateSize({ animate: false }))
      resize.observe(root)

      const order: { band: number; raise: () => void }[] = []
      let destroyed = false
      let zooming = false
      let exactCenter: LngLat | null = center
      let pending: { next: Partial<Viewport>; animate: ViewportOptions['animate'] } | null = null

      const setTheme = (next: Theme) => {
        if (destroyed || !tiles) return

        tiles.setUrl(next === 'dark' && dark ? dark : light)
        native.getPane('tilePane')!.style.filter = next === 'dark' && !dark ? DARK_FILTER : ''
      }

      setTheme(theme)

      const getViewport = () => ({
        center: exactCenter ?? unflip(native.getCenter()),
        zoom: native.getZoom() - ZOOM_OFFSET,
      })

      const setViewport = (
        next: Partial<Viewport>,
        animate: ViewportOptions['animate'] = false,
      ) => {
        if (zooming) {
          pending = { next: { ...pending?.next, ...next }, animate }

          return
        }

        const target = { ...getViewport(), ...next }

        if (animate === 'fly' && !prefersReducedMotion()) {
          native.flyTo(flip(target.center), target.zoom + ZOOM_OFFSET, { duration: 2 })

          return
        }

        native.setView(flip(target.center), target.zoom + ZOOM_OFFSET, {
          animate: Boolean(animate) && !prefersReducedMotion(),
        })

        if (!animate) exactCenter = target.center
      }

      native.on('move', () => {
        exactCenter = null
      })

      native.on('zoomanim', () => {
        zooming = true
      })

      native.on('zoomend', () => {
        zooming = false
      })

      native.on('moveend', () => {
        if (zooming || !pending) return

        const { next, animate } = pending
        pending = null
        setViewport(next, animate)
      })

      const listen = (type: 'move' | 'moveend', cb: () => void) => {
        const listener = () => cb()
        native.on(type, listener)

        return () => void native.off(type, listener)
      }

      const addLayer = <Data, Style>(
        band: number,
        layer: Polyline | GeoJSON,
        apply: (data: Data, style: Style) => boolean,
        events?: LayerEvents,
      ): LayerHandle<Data, Style> => {
        const entry = { band, raise: () => void layer.bringToFront() }
        order.push(entry)

        if (events) {
          const featureAt = (event: LeafletMouseEvent): Feature => event.sourceTarget.feature

          layer.on('click', (event: LeafletMouseEvent) =>
            events.onClick?.(featureAt(event), unflip(event.latlng)),
          )
          layer.on('mousemove', (event: LeafletMouseEvent) =>
            events.onHover?.(featureAt(event), unflip(event.latlng)),
          )
          layer.on('mouseout', () => events.onHover?.(null, null))
        }

        layer.addTo(native)

        return {
          update(data, style) {
            if (destroyed) return

            const redrawn = apply(data, style)

            if (redrawn) order.filter((item) => item.band === band).forEach((item) => item.raise())
          },

          toFront() {
            if (destroyed) return

            order.splice(order.indexOf(entry), 1)
            order.push(entry)
            entry.raise()
          },

          remove() {
            const position = order.indexOf(entry)

            if (destroyed || position < 0) return

            order.splice(position, 1)
            layer.remove()
          },
        }
      }

      const addFeatures = <Style>(
        band: number,
        data: FeatureCollection,
        style: (feature: Feature) => Style,
        toPath: (style: Style) => PathOptions,
        events?: LayerEvents,
      ) => {
        const inert = band === 2 && !events

        const shared = {
          pane: inert ? DOTS_PANE : BANDS[band],
          renderer: inert ? dotsRenderer : renderers[band],
          interactive: Boolean(events),
        }

        const styleWith = (styleOf: (feature: Feature) => Style) => (feature?: Feature) =>
          feature ? toPath(styleOf(feature)) : {}

        const layer = L.geoJSON(data, {
          ...shared,
          style: styleWith(style),
          pointToLayer: (_, at) => L.circleMarker(at, shared),
        })

        let current = data

        return addLayer<FeatureCollection, (feature: Feature) => Style>(
          band,
          layer,
          (nextData, nextStyle) => {
            const changed = nextData !== current

            current = nextData
            layer.options.style = styleWith(nextStyle)

            if (changed) layer.clearLayers().addData(nextData)
            else layer.resetStyle()

            return changed
          },
          events,
        )
      }

      return {
        native,

        map: {
          getViewport,

          setViewport: (next, options) => setViewport(next, options?.animate),

          fitBounds([southWest, northEast], padding = 0) {
            native.fitBounds([flip(southWest), flip(northEast)], {
              padding: [padding, padding],
              animate: false,
            })
          },

          getBounds() {
            const bounds = native.getBounds()

            return [unflip(bounds.getSouthWest()), unflip(bounds.getNorthEast())]
          },

          project(at) {
            const { x, y } = native.latLngToContainerPoint(flip(at))

            return [x, y]
          },

          unproject: (point) => unflip(native.containerPointToLatLng(point)),

          onMove: (cb) => listen('move', cb),

          onMoveEnd: (cb) => listen('moveend', cb),

          onClick(cb) {
            const listener = ({ latlng }: LeafletMouseEvent) => cb(unflip(latlng))
            native.on('click', listener)

            return () => void native.off('click', listener)
          },

          onGestureBlocked(cb) {
            blocked.add(cb)

            return () => void blocked.delete(cb)
          },

          addOverlay(overlay, at, options) {
            const restore = saveOverlay(overlay)
            anchorOverlay(overlay, options)

            const icon = new L.DivIcon()
            icon.createIcon = () => overlay

            const marker = L.marker(flip(at), {
              icon,
              keyboard: false,
              interactive: false,
              autoPanOnFocus: false,
            }).addTo(native)

            return {
              move(next) {
                if (!destroyed) marker.setLatLng(flip(next))
              },

              remove() {
                if (!destroyed) marker.remove()

                restore()
              },
            }
          },

          addLine(path, style, events) {
            const line = L.polyline(path.map(flip), {
              ...toLinePath(style),
              pane: BANDS[1],
              renderer: renderers[1],
              interactive: Boolean(events),
            })

            line.feature = toLine(path)

            let current = path

            return addLayer<LngLat[], LineStyle>(
              1,
              line,
              (nextPath, nextStyle) => {
                if (nextPath !== current) {
                  current = nextPath
                  line.feature = toLine(nextPath)
                  line.setLatLngs(nextPath.map(flip))
                }

                line.setStyle(toLinePath(nextStyle))

                return false
              },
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
                color: stroke,
                weight: strokeWidth,
                stroke: strokeWidth > 0,
              }),
              events,
            ),

          addPoints: (data, style, events) =>
            addFeatures(
              2,
              data,
              style,
              ({ color, radius, opacity = 1 }) => ({
                fillColor: color,
                fillOpacity: opacity,
                radius,
                stroke: false,
              }),
              events,
            ),

          destroy() {
            if (destroyed) return

            destroyed = true
            resize.disconnect()
            blocked.clear()
            native.off()
            Object.assign(native, { _animatingZoom: false })
            native.stop()
            native.remove()
            root.remove()
          },

          setTheme,
        },
      }
    },
  }
}
