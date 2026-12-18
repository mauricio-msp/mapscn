import { expect, test } from 'vitest'

import { google } from '@/registry/engines/google'
import { mapbox } from '@/registry/engines/mapbox'
import type { MapEngine, MountOptions } from '@/registry/map/engine'

const options: MountOptions = {
  center: [0, 0],
  zoom: 1,
  theme: 'light',
  interactive: true,
  basemap: 'default',
  gestures: 'cooperative',
}

const engines: [MapEngine, RegExp][] = [
  [mapbox({ accessToken: undefined }), /access token/],
  [google({ apiKey: undefined }), /API key/],
]

test.each(engines)('$name explains the missing key and leaves no element', async (engine, text) => {
  const host = document.createElement('div')

  await expect(engine.mount(host, options)).rejects.toThrow(text)
  expect(host.children).toHaveLength(0)
})
