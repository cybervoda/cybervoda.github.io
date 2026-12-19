import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    {
      name: 'iphone',
      use: { ...devices['iPhone 13'], browserName: 'webkit', viewport: { width: 390, height: 844 } },
    },
    {
      name: 'inapp',
      use: { browserName: 'chromium', viewport: { width: 360, height: 600 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'narrow',
      use: { browserName: 'chromium', viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT}`,
    url: `http://localhost:${PORT}/`,
    env: { PLAYWRIGHT: '1' },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
