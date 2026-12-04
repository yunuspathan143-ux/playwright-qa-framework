// ============================================================================
// Part 6 (Flaky Test Triage) - Corrected version of the junior engineer's spec
//
// Summary of the 6 fixes applied (see docs/TRIAGE.md for full details):
// 1. Removed `mode: 'serial'` and shared `let cartCount` so each test is independent.
// 2. Used our `storageState` role fixture (`sauce-auth.fixture.ts`) for automatic login.
// 3. Removed `waitForTimeout(3000)` hard sleep and relied on Playwright auto-waiting.
// 4. Replaced `.count()` / `.textContent()` with auto-retrying web-first assertions (`toHaveText`).
// 5. Removed `{ force: true }` on Checkout so real UI blocking issues are not hidden.
// 6. Replaced brittle XPath/CSS selectors with Page Objects using built-in locators only.
// ============================================================================

// Import our custom role fixture (defaults to standard_user storageState)
import { test, expect } from '../../fixtures/sauce-auth.fixture';
// Import Page Objects (uses built-in locators only, no CSS/XPath)
import { InventoryPage } from '../../pages/saucedemo/inventory.page';
import { CartPage } from '../../pages/saucedemo/cart.page';
// Import product test data
import { sauceProducts } from '../../test-data/saucedemo.data';

// Group the fixed, independent tests (no serial mode, no shared mutable state)
test.describe('Triage - Fixed Cart & Checkout Specs', () => {
  // Test 1: Independent test to add an item and verify cart badge using web-first assertion
  test('adds item and verifies cart badge count', { tag: ['@regression'] }, async ({ page }) => {
    // Create InventoryPage instance
    const inventoryPage = new InventoryPage(page);

    // Go directly to inventory (already logged in via storageState fixture)
    await inventoryPage.goto();
    // Add Sauce Labs Backpack using built-in getByTestId locator
    await inventoryPage.addItem(sauceProducts.backpack.slug);

    // Use Playwright's auto-retrying web-first assertion (no waitForTimeout, no .count())
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  // Test 2: Independent test that sets up its own cart item before checking cart price & checkout
  test(
    'shows correct item price in cart and navigates to checkout',
    { tag: ['@regression'] },
    async ({ page }) => {
      // Create page objects
      const inventoryPage = new InventoryPage(page);
      const cartPage = new CartPage(page);

      // Set up preconditions inside this test so it can run alone or in parallel
      await inventoryPage.goto();
      await inventoryPage.addItem(sauceProducts.backpack.slug);
      await inventoryPage.openCart();

      // Verify the item price using web-first auto-retrying assertion
      await expect(cartPage.itemPrices.first()).toHaveText(sauceProducts.backpack.price);

      // Click Checkout normally without { force: true } so real UI blocking issues are caught
      await cartPage.proceedToCheckout();
      // Verify navigation to checkout step one
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    },
  );
});
