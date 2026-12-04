// Import Playwright's defineConfig helper and device presets
import { defineConfig, devices } from '@playwright/test';
// Import environment settings
import { env } from './config/env';
// Import the active app config (controlled by APP=saucedemo or APP=todomvc)
import { getActiveAppConfig } from './config/apps';

// Get the configuration for the currently selected UI app
const activeApp = getActiveAppConfig();

// Export the Playwright configuration
export default defineConfig({
  // Root folder where Playwright looks for test files
  testDir: './tests',
  // Run tests inside each file in parallel for speed
  fullyParallel: true,
  // Fail the CI build if someone accidentally left test.only in the code
  forbidOnly: !!process.env.CI,
  // Retry failed tests: 2 times on CI, 1 time locally
  retries: process.env.CI ? 2 : 1,
  // Limit parallel workers on CI for stability; use default locally
  workers: process.env.CI ? 2 : undefined,
  // Generate both a clean console list and an HTML report
  reporter: [['list'], ['html', { open: 'never' }]],
  // Maximum time (30 seconds) a single test can run
  timeout: 30_000,
  // Maximum time (5 seconds) for each expect() assertion
  expect: {
    timeout: 5_000,
  },
  // Shared settings for all tests
  use: {
    // Capture a trace only when a test fails and is retried
    trace: 'on-first-retry',
    // Take a screenshot only when a test fails
    screenshot: 'only-on-failure',
  },
  // Separate Playwright projects for UI tests and API tests
  projects: [
    {
      // UI test project (runs tests for the selected APP)
      name: 'ui',
      // Look in the active app's folder (and triage folder when running saucedemo)
      testMatch:
        activeApp.name === 'saucedemo'
          ? ['saucedemo/**/*.spec.ts', 'triage/**/*.spec.ts']
          : ['todomvc/**/*.spec.ts'],
      use: {
        // Use Desktop Chrome browser settings
        ...devices['Desktop Chrome'],
        // Set baseURL from the active app config
        baseURL: activeApp.baseUrl,
        // Set which HTML attribute page.getByTestId() looks for
        testIdAttribute: activeApp.testIdAttribute,
      },
    },
    {
      // API test project (runs Restful-Booker API tests)
      name: 'api',
      // Only run files inside tests/api/
      testMatch: ['api/**/*.spec.ts'],
      use: {
        // Set baseURL for APIRequestContext
        baseURL: env.bookerBaseUrl,
      },
    },
  ],
});
