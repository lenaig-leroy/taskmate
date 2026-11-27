// End-to-end tests: a real browser uses the app, with the real API and a real database.
// Playwright starts both servers itself, on other ports than `npm start` / `npm run dev`,
// with a separate database that is reset with the demo data before every run.

import { defineConfig, devices } from '@playwright/test';
import { API_URL, APP_URL } from './e2e/urls';

const CI = !!process.env['CI'];

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',

  // Screenshots depend on the fonts of the operating system: the reference images are
  // made on Windows, so they are only compared locally (see docs/ARCHITECTURE.md)
  ignoreSnapshots: CI,
  // Zero tolerance: on the same computer, two runs give identical images
  expect: { toHaveScreenshot: { maxDiffPixels: 0, threshold: 0 } },

  use: {
    baseURL: APP_URL,
    locale: 'en-US', // Browser language: the app starts in English
    trace: 'retain-on-failure',
  },

  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],

  webServer: [
    {
      // Creates the database if needed, resets it with the demo data, then starts the API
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
