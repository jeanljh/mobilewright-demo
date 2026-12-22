import { defineConfig } from 'mobilewright';
import { PatientDriver } from './e2e/support/driver';

export default defineConfig({
  driver: new PatientDriver(),
  testDir: './e2e/tests',
  testMatch: '**/*.test.ts',
  globalSetup: './e2e/support/globalSetup.ts',
  bundleId: 'com.windcheck',
  // The longest journeys also call test.slow().
  timeout: 120_000,
  // Generous for slow emulators, like CI's. Passing tests don't wait for it.
  expect: { timeout: 15_000 },
  // Emulators and simulators have the odd bad run, so CI tries a failed test again, twice.
  retries: process.env.CI ? 2 : 0,
  forbidOnly: Boolean(process.env.CI),
  viewTree: 'on-failure',
  // Set here rather than with --reporter, so CI and local runs match.
  reporter: process.env.CI ? [['list'], ['blob']] : [['list'], ['html', { open: 'never' }]],
  use: {
    actionTimeout: 15_000,
    appLaunchTimeout: 40_000,
    animations: 'off',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'android',
      use: {
        platform: 'android',
        // Emulators only, so a plugged-in phone is left alone.
        deviceType: 'emulator',
        installApps: './android/app/build/outputs/apk/debug/app-debug.apk',
      },
    },
    {
      name: 'ios',
      use: {
        platform: 'ios',
        deviceType: 'simulator',
        deviceName: /iPhone/,
        installApps: './ios/build/WindCheck.zip',
      },
    },
  ],
});
