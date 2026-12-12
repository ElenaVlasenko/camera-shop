import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
const target = process.env.TEST_TARGET || 'ui';
const port = target === 'demo' ? 5190 : 5185;
const local = target === 'ui' || target === 'demo';
const reportTarget = process.env.REPORT_VARIANT || target;
const root = path.resolve(import.meta.dirname, '..');
export default defineConfig({
  testDir: './specs',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 2,
  timeout: 30_000,
  expect: { timeout: 7000 },
  outputDir: `${root}/test-results/${reportTarget}`,
  reporter: [
    ['list'],
    ['html', { outputFolder: `${root}/playwright-report/${reportTarget}`, open: 'never' }],
    ['json', { outputFile: `${root}/artifacts/${reportTarget}/results.json` }],
    ['junit', { outputFile: `${root}/artifacts/${reportTarget}/junit.xml` }],
    [
      'allure-playwright',
      { resultsDir: process.env.ALLURE_RESULTS_DIR || `${root}/allure-results`, detail: true }
    ]
  ],
  use: {
    baseURL:
      process.env.BASE_URL ||
      (target === 'published'
        ? 'https://elenavlasenko.github.io/camera-shop/'
        : `http://127.0.0.1:${port}/camera-shop/`),
    ...devices['Desktop Chrome'],
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    { name: 'demo', testMatch: '**/demo/*.spec.ts' },
    { name: 'ui', testMatch: '**/ui/*.spec.ts' },
    {
      name: 'api',
      testMatch: '**/api/*.spec.ts',
      use: {
        baseURL: process.env.API_BASE_URL || 'https://camera-shop.accelerator.htmlacademy.pro'
      }
    },
    { name: 'published', testMatch: '**/smoke/*.spec.ts' }
  ],
  webServer: local
    ? {
        command: process.env.PREVIEW
          ? `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`
          : `npm run start -- --host 127.0.0.1 --port ${port} --strictPort`,
        cwd: root,
        url: `http://127.0.0.1:${port}/camera-shop/`,
        reuseExistingServer: false,
        timeout: 60000
      }
    : undefined
});
