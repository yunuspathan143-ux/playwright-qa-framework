// Import fs and path from Node.js to save storageState JSON files on disk
import fs from 'fs';
import path from 'path';
// Import Playwright's base test and expect
import { test as base, expect } from '@playwright/test';
// Import LoginPage so we reuse our page object instead of duplicating login steps
import { LoginPage } from '../pages/saucedemo/login.page';
// Import env for password and base URL
import { env } from '../config/env';

// Define the allowed user roles for Sauce Demo (plus 'guest' for logged-out tests)
export type SauceRole =
  'standard_user' | 'locked_out_user' | 'problem_user' | 'performance_glitch_user' | 'guest';

// Declare the custom worker-scoped option/fixture types
type SauceWorkerFixtures = {
  // Option that a test file can override with test.use({ role: '...' })
  role: SauceRole;
  // Worker-scoped fixture that holds the saved storageState file path
  roleStorageState: string | undefined;
};

// Extend Playwright's base test with our role and roleStorageState fixtures
export const test = base.extend<Record<never, never>, SauceWorkerFixtures>({
  // Default role is 'standard_user'; override per file with test.use({ role: 'problem_user' })
  role: ['standard_user', { option: true, scope: 'worker' }],

  // Worker-scoped fixture: logs in ONCE per worker for the chosen role
  roleStorageState: [
    async ({ browser, role }, use, workerInfo) => {
      // If the test wants a logged-out user, return undefined (no saved session)
      if (role === 'guest') {
        await use(undefined);
        return;
      }

      // Build a unique file path for this worker and role inside .auth/
      const authDir = path.resolve(process.cwd(), '.auth');
      // Create the .auth folder if it does not exist yet
      fs.mkdirSync(authDir, { recursive: true });
      // File name includes worker index and role so parallel workers never collide
      const stateFile = path.join(authDir, `worker-${workerInfo.parallelIndex}-${role}.json`);

      // If this worker already logged in for this role, reuse the saved file
      if (!fs.existsSync(stateFile)) {
        // Open a fresh browser context with baseURL set
        const context = await browser.newContext({ baseURL: env.sauceDemoBaseUrl });
        // Open a new page in that context
        const page = await context.newPage();
        // Create LoginPage instance
        const loginPage = new LoginPage(page);
        // Go to the login page
        await loginPage.goto();
        // Log in with the chosen role and shared password
        await loginPage.login(role, env.sauceDemoPassword);
        // Wait until we land on the inventory page before saving session state
        await expect(page).toHaveURL(/inventory\.html/);
        // Save cookies and localStorage to the JSON file
        await context.storageState({ path: stateFile });
        // Close the temporary setup context
        await context.close();
      }

      // Pass the storageState file path to all tests in this worker
      await use(stateFile);
    },
    // Mark this fixture as worker-scoped so it runs once per worker, not per test
    { scope: 'worker' },
  ],

  // Tell Playwright's built-in storageState fixture to use our worker-scoped file
  storageState: async ({ roleStorageState }, use) => {
    // Provide the saved state file (or undefined for guest)
    await use(roleStorageState);
  },
});

// Re-export expect so test files only need one import
export { expect };
