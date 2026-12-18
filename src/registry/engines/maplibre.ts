import type { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl'

import { BLANK_STYLE, createGLInstance, createRoot, type GLMap } from '@/registry/engines/gl'
import type { MapEngine } from '@/registry/map/engine'

export interface MapLibreOptions {
  /** Style URL or object for the light theme. Defaults to OpenFreeMap Positron. */
  light?: string | StyleSpecification
  /** Style URL or object for the dark theme. Defaults to OpenFreeMap Dark. */
  dark?: string | StyleSpecification
  /** Self-hosted worker file. Only needed when the bundler cannot resolve it. */
  workerUrl?: string
}

export function maplibre(options: MapLibreOptions = {}): MapEngine<MapLibreMap> {
  const styles = {
    light: options.light ?? 'https://tiles.openfreemap.org/styles/positron',
    dark: options.dark ?? 'https://tiles.openfreemap.org/styles/dark',
  }

  return {
    name: 'maplibre',

    async mount(el, { center, zoom, theme, interactive, basemap, gestures }) {
      const [lib] = await Promise.all([
        import('maplibre-gl'),
        import('maplibre-gl/dist/maplibre-gl.css'),
      ])

      lib.setWorkerUrl(
        options.workerUrl ??
          new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString(),
      )

      const root = createRoot(el)

      let native: MapLibreMap

      try {
        native = new lib.Map({
          container: root,
          style: basemap === 'blank' ? BLANK_STYLE : styles[theme],
          center,
          zoom,
          interactive,
          keyboard: false,
          cooperativeGestures: interactive && gestures === 'cooperative',
          attributionControl: { compact: false },
        })
      } catch (error) {
        root.remove()

        throw error
      }

      const nativeHint = root.querySelector<HTMLElement>('.maplibregl-cooperative-gesture-screen')
      nativeHint?.style.setProperty('display', 'none')

      const map = await createGLInstance({
        native: native as unknown as GLMap,
        root,
        prefix: 'maplibregl',
        Marker: lib.Marker,
        styles,
        basemap,
        project: (type) => native.setProjection({ type }),
      })

      return {
        native,

        map: {
          ...map,

          onGestureBlocked(cb) {
            const subscription = native.on('cooperativegestureprevented', ({ gestureType }) =>
              cb(gestureType === 'wheel_zoom' ? 'wheel' : 'touch'),
            )

            return () => subscription.unsubscribe()
          },
        },
      }
    },
  }
}
