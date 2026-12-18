import type { Map as MapboxMap, StyleSpecification } from 'mapbox-gl'

import { BLANK_STYLE, createGLInstance, createRoot, type GLMap } from '@/registry/engines/gl'
import type { MapEngine } from '@/registry/map/engine'

export interface MapboxOptions {
  /** Public access token. Restrict it to your domains in the Mapbox account page. */
  accessToken: string | undefined
  /** Style URL or object for the light theme. Defaults to Mapbox Light. */
  light?: string | StyleSpecification
  /** Style URL or object for the dark theme. Defaults to Mapbox Dark. */
  dark?: string | StyleSpecification
}

export function mapbox({
  accessToken,
  light = 'mapbox://styles/mapbox/light-v11',
  dark = 'mapbox://styles/mapbox/dark-v11',
}: MapboxOptions): MapEngine<MapboxMap> {
  const styles = { light, dark }

  return {
    name: 'mapbox',

    async mount(el, { center, zoom, theme, interactive, basemap, gestures }) {
      if (!accessToken) throw new Error('Mapbox needs an access token.')

      const [lib] = await Promise.all([import('mapbox-gl'), import('mapbox-gl/dist/mapbox-gl.css')])

      const root = createRoot(el)

      let native: MapboxMap

      try {
        native = new lib.Map({
          accessToken,
          container: root,
          style: basemap === 'blank' ? BLANK_STYLE : styles[theme],
          center,
          zoom,
          interactive,
          keyboard: false,
          projection: 'mercator',
          cooperativeGestures: interactive && gestures === 'cooperative',
        })
      } catch (error) {
        root.remove()

        throw error
      }

      const map = await createGLInstance({
        native: native as unknown as GLMap,
        root,
        prefix: 'mapboxgl',
        Marker: lib.Marker,
        styles,
        basemap,
        projection: 'mercator',
        project: (projection) => native.setProjection(projection),
      })

      return { native, map }
    },
  }
}
