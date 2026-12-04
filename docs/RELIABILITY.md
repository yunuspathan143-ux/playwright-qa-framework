# Reliability Challenge Report (`docs/RELIABILITY.md`)

## Command & Results

1. **Sauce Demo + Triage + Restful-Booker API:**

   ```bash
   npx playwright test --repeat-each=5 --workers=4
   ```
   - **Result:** **95 / 95 passed** in `1.7m` (including `problem_user` defect documented with `test.fail()`). Zero retries were needed.

2. **TodoMVC (`APP=todomvc`):**
   ```bash
   APP=todomvc npx playwright test --project=ui --repeat-each=5 --workers=4
   ```
   - **Result:** **20 / 20 passed** cleanly in parallel across 4 workers.

## Risks We Designed Against

Everything passed on the first stress run because the framework was built to prevent the most common sources of flakiness:

1. **Worker Collisions on Saved Sessions (`storageState`):**
   Instead of sharing one `auth.json` file across all workers (which causes race conditions when multiple workers write to the same file), `fixtures/sauce-auth.fixture.ts` saves `worker-${workerInfo.parallelIndex}-${role}.json` once per worker per role.
2. **Shared Mutable State & Test Order Dependencies:**
   Every test runs in a fresh browser context, sets up its own cart/data, and never relies on another test's side effects.
3. **Slow Network / `performance_glitch_user` Timeouts:**
   Rather than raising the global `timeout` in `playwright.config.ts`, `performance-user.spec.ts` uses `test.slow()` and a local assertion timeout (`15s`) so slow responses don't mask real hangs elsewhere.
4. **Restful-Booker Data Resets & Parallel API Collisions:**
   API tests never rely on pre-existing booking IDs. Every test creates its own booking via `createdBooking` fixture and deletes it in a `finally` block.
5. **Non-Retrying Assertions & Hard Sleeps:**
   All UI tests use built-in locators (`getByRole`, `getByPlaceholder`, `getByTestId`) and web-first auto-retrying assertions (`toHaveText`, `toBeVisible`, `toHaveCount`), with zero `waitForTimeout` calls.
