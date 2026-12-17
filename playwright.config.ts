// Desktop run of the web pages the app embeds. Device tests use mobilewright.config.ts.
import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.MOCK_PORT ?? 4010);

export default defineConfig({
  testDir: './e2e/web',
  testMatch: '**/*.pw.ts',
  outputDir: 'test-results/web',
  reporter: [['list']],
  use: { ...devices['Pixel 7'], baseURL: `http://127.0.0.1:${port}` },
  webServer: {
    command: 'npm run mock-server',
    url: `http://127.0.0.1:${port}/health`,
    reuseExistingServer: true,
  },
});
