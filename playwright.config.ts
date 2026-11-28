// End-to-end tests
import { defineConfig, devices } from '@playwright/test';
import { API_URL, APP_URL } from './e2e/urls';

const CI = !!process.env['CI'];

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',

  ignoreSnapshots: CI,
  // No shade of color may differ; up to 30 pixels for the smoothing of rounded corners,
  // which varies a little between runs (a real change affects hundreds of pixels)
  expect: { toHaveScreenshot: { maxDiffPixels: 30, threshold: 0 } },

  use: {
    baseURL: APP_URL,
    locale: 'en-US',
    trace: 'retain-on-failure',
  },

  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],

  webServer: [
    {
      command: 'node database/scripts/setup.js && node database/scripts/reset.js && node server.js',
      cwd: 'backend',
      url: `${API_URL}/health`,
      env: { PORT: '3100', DB_NAME: process.env['E2E_DB_NAME'] ?? 'taskmate_e2e' },
      reuseExistingServer: !CI,
      timeout: 60_000,
    },
    {
      command: 'npx ng serve --configuration e2e --port 4300',
      url: APP_URL,
      reuseExistingServer: !CI,
      timeout: 180_000,
    },
  ],
});
