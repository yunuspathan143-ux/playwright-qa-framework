# Flaky Test Investigation & Code Review (`docs/TRIAGE.md`)

## 1. Problems Ranked by Impact

| Rank             | Problem in the Spec                                                                                 | Why It Causes Flakiness or Misleading Results                                                                                                                                                                                                                                                                                             |
| :--------------- | :-------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1 (Critical)** | **Broken test isolation + `mode: 'serial'` + shared `let cartCount`**                               | Test 2 (`checkout shows correct price`) assumes Test 1 already logged in and added an item to the cart. In Playwright, each `test()` gets a **fresh browser context**, so Test 2 opens `/cart.html` logged out and with an empty cart. Sharing `cartCount` across tests also creates hidden dependencies and prevents parallel execution. |
| **2 (High)**     | **Non-retrying assertions (`count()` / `textContent()` + `toBe()`)**                                | `await locator.count()` and `await locator.textContent()` read the DOM **once immediately** without waiting. If the UI takes 50ms to update in CI, `toBe(1)` or `toBe('$29.99')` fails immediately. Web-first assertions like `await expect(locator).toHaveText(...)` automatically retry until the timeout.                              |
| **3 (High)**     | **Hard wait (`page.waitForTimeout(3000)`)**                                                         | Sleeping for 3 seconds slows down every run and still fails in CI if the page takes 3.1 seconds. It hides real loading states instead of waiting for a specific UI condition.                                                                                                                                                             |
| **4 (Medium)**   | **Clicking with `{ force: true }`**                                                                 | `{ force: true }` skips Playwright's actionability checks (visibility, enabled state, not covered by another element). If a modal or spinner covers `#checkout`, the test still passes or clicks through—giving a **false positive** (misleading result).                                                                                 |
| **5 (Medium)**   | **Brittle XPath and CSS selectors (`//div[@class="inventory_list"]/div[1]//button`, `#user-name`)** | Positional XPath (`div[1]`) breaks whenever product order or DOM wrappers change. Built-in locators (`getByRole`, `getByPlaceholder`, `getByTestId`) are much more resilient and match how users see the page.                                                                                                                            |
| **6 (Low)**      | **Hardcoded URLs and credentials**                                                                  | `https://www.saucedemo.com` and `'secret_sauce'` are hardcoded instead of using `baseURL`, `.env` config, Page Objects, and the `storageState` role fixture.                                                                                                                                                                              |

---

## 2. PR Review Comments (Mentoring Tone)

- **[blocker]** `test.describe.configure({ mode: 'serial' })` and `let cartCount: number;`:

  > Nice job getting the flow working locally! In Playwright, each test gets its own isolated browser context, so the second test won't have the login session or cart item from the first test. Let's remove `serial` mode and the shared `cartCount` variable, and let each test set up its own state (using our `storageState` role fixture for login).

- **[blocker]** `await page.locator('.shopping_cart_badge').count()` & `await page.locator('.inventory_item_price').textContent()`:

  > `.count()` and `.textContent()` only check the DOM once at that exact millisecond, which is why this passes on a fast laptop and flakes in CI. Let's switch to Playwright's auto-retrying web-first assertions: `await expect(inventoryPage.cartBadge).toHaveText('1')` and `await expect(cartPage.itemPrices.first()).toHaveText('$29.99')`.

- **[blocker]** `await page.waitForTimeout(3000);`:

  > Hard sleeps make the suite slow and still flake when CI is busy. Since web-first assertions and Playwright's click/fill actions already wait automatically, we can remove `waitForTimeout(3000)` completely.

- **[suggestion]** `await page.click('#checkout', { force: true });`:

  > Using `{ force: true }` bypasses Playwright's checks that verify the button is actually visible and clickable by a real user. Let's remove `{ force: true }` so we catch real UI bugs if something blocks the button.

- **[suggestion]** `//div[@class="inventory_list"]/div[1]//button` and CSS selectors:

  > Positional XPath like `div[1]` breaks easily if the layout changes. Let's use our Page Objects (`LoginPage`, `InventoryPage`, `CartPage`) with built-in locators (`getByRole`, `getByPlaceholder`, `getByTestId`) so locator changes only need to be updated in one place.

- **[nit]** Hardcoded `'https://www.saucedemo.com'` and `'secret_sauce'`:
  > Let's use `baseURL` (via `page.goto('/')`) and our `test-data/saucedemo.data.ts` / `.env` config so credentials and URLs aren't duplicated across specs.

---

## 3. Corrected Spec

The fixed, parallel-safe version of this spec has been added at:
`tests/triage/cart-checkout.spec.ts`
