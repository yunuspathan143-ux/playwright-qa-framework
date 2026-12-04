# Playwright + TypeScript QA Automation Framework

A simple, beginner-friendly, config-driven Playwright + TypeScript framework covering **Sauce Demo (UI)**, **Restful-Booker (API)**, and **TodoMVC (Multi-App UI)** with GitHub Actions CI.

---

## Setup in Under 5 Minutes

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Install Chromium browser:**
   ```bash
   npx playwright install chromium
   ```
3. **Create your `.env` file:**
   ```bash
   cp .env.example .env
   ```
   _(On Windows PowerShell: `Copy-Item .env.example .env`)_
4. **Verify TypeScript & Linting:**
   ```bash
   npm run typecheck && npm run lint
   ```

---

## How to Run Tests

### By Project (UI vs API)

- Run everything for the default app (`saucedemo` + `api`):
  ```bash
  npx playwright test
  ```
- Run **UI tests only**:
  ```bash
  npm run test:ui
  ```
- Run **API tests only**:
  ```bash
  npm run test:api
  ```

### By Tag (`@smoke` / `@regression`)

- Run fast smoke tests (used on PRs):
  ```bash
  npm run test:smoke
  ```
- Run regression tests:
  ```bash
  npm run test:regression
  ```

### By App (`saucedemo` vs `todomvc`)

- Run **Sauce Demo** UI tests:
  ```bash
  APP=saucedemo npx playwright test --project=ui
  ```
- Run **TodoMVC** UI tests:
  ```bash
  APP=todomvc npx playwright test --project=ui
  ```
  _(On Windows PowerShell: `$env:APP='todomvc'; npx playwright test --project=ui`)_

### By Role (Sauce Demo)

Roles are configured per spec file via `test.use({ role: '...' })` using our worker-scoped `storageState` fixture (`fixtures/sauce-auth.fixture.ts`):

- `standard_user` (default): `inventory.spec.ts`, `checkout.spec.ts`
- `guest` (logged out): `auth.spec.ts`
- `performance_glitch_user`: `performance-user.spec.ts`
- `problem_user`: `problem-user.spec.ts`

To run a single role's spec file:

```bash
npx playwright test tests/saucedemo/performance-user.spec.ts
```

---

## How to Onboard a Third App

1. **Add env URL** in `.env.example` and `config/env.ts`.
2. **Register the app** in `config/apps.ts` (add the new key to `AppName` and `apps` with its `baseUrl`, `testDir`, `testIdAttribute`, `roles`, and `tags`).
3. **Update `testMatch`** in `playwright.config.ts` for the `ui` project so it points to your new app's test folder when `APP=<newapp>`.
4. **Create Page Objects** under `pages/<newapp>/` using built-in locators (`getByRole`, `getByText`, `getByPlaceholder`, `getByLabel`).
5. **Create Tests** under `tests/<newapp>/` and run with `APP=<newapp> npx playwright test --project=ui`.

---

## Main Design Decisions

- **Built-in Locators Only:** Every Page Object uses Playwright's recommended built-in locators (`getByRole`, `getByText`, `getByPlaceholder`, `getByLabel`) with zero `getByTestId`, CSS, or XPath selectors.
- **Worker-Scoped `storageState` Fixture:** Logs in **once per worker per role** and saves `worker-<index>-<role>.json` under `.auth/`, keeping tests fast and parallel-safe.
- **Isolated API Test Data (`try/finally`):** Every API test creates its own booking and cleans it up in `finally`—even if the test fails—so Restful-Booker sleeps/resets never break tests.
- **Strict TypeScript + Zod:** Catches type bugs at compile time and validates API response shapes at runtime.
- **Beginner-Friendly Comments:** Every file includes clear line-by-line comments for easy maintenance and onboarding.

---

## Additional Documentation

- [GitHub Actions CI Run Proof](https://github.com/yunuspathan143-ux/playwright-qa-framework/actions/workflows/playwright.yml)
- [Flaky Test Triage & PR Review](docs/TRIAGE.md)
- [Reliability Challenge Report](docs/RELIABILITY.md)
- [AI Usage Disclosure](docs/AI_USAGE.md)

---

## What We Would Do With More Time

- Add **Playwright CI Sharding** (`--shard=1/2`, `--shard=2/2`) to cut CI execution time in half as the suite grows.
- Publish the HTML report to **GitHub Pages** on each nightly run for one-click viewing.
- Add **cross-browser projects** (Firefox / WebKit) for critical `@smoke` journeys.
- Add **network/API mocking** helpers for edge-case error states (e.g., HTTP 503 on checkout).
