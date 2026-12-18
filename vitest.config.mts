import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

const pathOf = (file: string) => new URL(file, import.meta.url).pathname.replace(/^\/(\w:)/, '$1')

const alias = { '@': pathOf('./src') }

const env = loadEnv('test', process.cwd(), 'NEXT_PUBLIC_')

const keys = { Mapbox: 'NEXT_PUBLIC_MAPBOX_TOKEN', Google: 'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY' }

for (const [engine, key] of Object.entries(keys)) {
  if (!env[key]) console.warn(`NOT VERIFIED: ${engine} tests will be skipped. Set ${key}.`)
}

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: 'unit', include: ['tests/unit/**/*.test.ts'] },
      },
      {
        resolve: {
          alias: { '@/lib/map-engine': pathOf('./tests/component/map-engine.ts'), ...alias },
        },
        plugins: [tailwindcss()],
        envPrefix: 'NEXT_PUBLIC_',
        optimizeDeps: {
          include: [
            'maplibre-gl',
            'leaflet',
            'supercluster',
            'axe-core',
            'react',
            'react-dom/client',
            'react/jsx-dev-runtime',
            'lucide-react',
            'cn',
          ],
        },
        test: {
          name: 'browser',
          include: ['tests/{contract,component}/**/*.test.{ts,tsx}'],
          testTimeout: 20000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            screenshotFailures: false,
            viewport: { width: 800, height: 600 },
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
