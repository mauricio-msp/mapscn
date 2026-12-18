import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test } from 'vitest'

const VENDOR =
  /(?:from|import|require|url)\s*\(?\s*['"](maplibre-gl|mapbox-gl|leaflet|@googlemaps)(\/[^'"]*)?['"]|(?<!@types\/)\bgoogle\.maps\b/

test('only registry/engines reaches a map vendor, static or dynamic', () => {
  const offenders = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => /\.(ts|tsx|css)$/.test(file) && !file.startsWith('registry/engines/'))
    .filter((file) => VENDOR.test(readFileSync(join('src', file), 'utf8')))

  expect(offenders).toEqual([])
})
