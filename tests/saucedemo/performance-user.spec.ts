// Import our custom fixture and expect
import { test, expect } from '../../fixtures/sauce-auth.fixture';
// Import InventoryPage page object
import { InventoryPage } from '../../pages/saucedemo/inventory.page';
// Import product test data
import { sauceProducts } from '../../test-data/saucedemo.data';

// Use performance_glitch_user for this file (logs in once per worker)
test.use({ role: 'performance_glitch_user' });

// Group slow-user tests together
test.describe('Sauce Demo - Performance Glitch User', () => {
  // Test 9: Passes reliably without raising global timeouts in playwright.config.ts
  test(
    'loads inventory and adds an item reliably for slow user',
    { tag: ['@regression'] },
    async ({ page }) => {
      // test.slow() triples the timeout for THIS test only (30s -> 90s)
      test.slow();

      // Create InventoryPage instance
      const inventoryPage = new InventoryPage(page);

      // Navigate to inventory (the role fixture already handled the slow login once)
      await inventoryPage.goto();
      // Wait up to 15s for the Products heading to appear (local assertion timeout)
      await expect(inventoryPage.pageTitle).toHaveText('Products', { timeout: 15_000 });

      // Add an item and verify cart badge updates
      await inventoryPage.addItem(sauceProducts.backpack.slug);
      await expect(inventoryPage.cartBadge).toHaveText('1');
    },
  );
});
