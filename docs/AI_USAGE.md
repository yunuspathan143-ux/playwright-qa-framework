# AI Usage Disclosure (`docs/AI_USAGE.md`)

## Tools Used

- **Antigravity (AI Coding Assistant):** Used to scaffold the Playwright + TypeScript folder structure, Page Objects, Zod schemas, custom fixtures, GitHub Actions workflow, and documentation with line-by-line beginner-friendly comments.

## Example Where AI Output Was Wrong / Weak (and How We Caught It)

1. **TodoMVC `baseURL` Navigation Bug:**
   The initial `TodoPage.goto()` called `await this.page.goto('/')`. Because `TODOMVC_BASE_URL` is `https://demo.playwright.dev/todomvc` (which includes a path), `goto('/')` navigated to `https://demo.playwright.dev/` and returned a **GitHub Pages 404**!
   - **How we caught it:** Running `APP=todomvc npx playwright test --project=ui` failed with a 30s timeout; inspecting `error-context.md` immediately showed the 404 page. We fixed it by changing `goto('/')` to `goto('')` so Playwright preserves the `/todomvc` path.
2. **Strict TypeScript Fixture Typing:**
   Initial `base.extend<Record<string, never>, SauceWorkerFixtures>` failed `tsc --noEmit` because `Record<string, never>` conflicted with the worker-scoped `role` option. We caught it with `npm run typecheck` and switched to `Record<never, never>`.

## Example Where AI Saved Real Time (and How We Verified It)

- **Boilerplate & Schema/Fixture Wiring:**
  AI generated the Restful-Booker `BookerClient`, Zod schemas (`utils/booker-schemas.ts`), `try/finally` cleanup fixture (`fixtures/booker.fixture.ts`), and worker-scoped `storageState` fixture (`fixtures/sauce-auth.fixture.ts`) in minutes.
- **How we verified it:**
  We ran `npm run typecheck`, `npm run lint`, `npm run format:check`, and executed the full suite **5 times in parallel** (`npx playwright test --repeat-each=5 --workers=4`) against the live Sauce Demo, Restful-Booker, and TodoMVC endpoints, confirming 95/95 and 20/20 passes.
