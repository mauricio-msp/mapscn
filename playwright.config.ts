import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://localhost:3210'

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  workers: 3,
  use: { baseURL, ...devices['Desktop Chrome'] },
  webServer: {
    command: 'pnpm build && pnpm start --port 3210',
    url: baseURL,
    timeout: 240_000,
    reuseExistingServer: false,
  },
})
