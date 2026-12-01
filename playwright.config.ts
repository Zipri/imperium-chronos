import { defineConfig, devices } from '@playwright/test';
const basePath = process.env.APP_BASE_PATH || '/';
const localUrl = `http://127.0.0.1:5173${basePath}`;
export default defineConfig({
  testDir: './tests', fullyParallel: true, forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0, reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || localUrl, trace: 'retain-on-failure' },
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : { command: process.env.PLAYWRIGHT_PREVIEW ? 'npm run preview -- --port 5173' : 'npm run dev -- --port 5173', url: localUrl, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'tablet-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 768 } } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
});
