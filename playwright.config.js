import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:5174',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  // Only start a local dev server when no external target is given.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : [
        {
          command: 'npx vite --port 5174 --host',
          url: 'http://localhost:5174',
          reuseExistingServer: true,
          timeout: 60_000,
        },
      ],
});
