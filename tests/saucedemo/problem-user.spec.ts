// Import our custom fixture and expect
import { test, expect } from '../../fixtures/sauce-auth.fixture';
// Import InventoryPage page object
import { InventoryPage } from '../../pages/saucedemo/inventory.page';
// Import product test data
import { sauceProducts } from '../../test-data/saucedemo.data';

// Use problem_user for this file (known UI bugs in Sauce Demo)
test.use({ role: 'problem_user' });

// Group known-defect tests so bugs stay visible while the CI suite stays green
test.describe('Sauce Demo - Problem User Known Defects', () => {
  // Test 10: Document the known defect where problem_user cannot remove an item from inventory
  test(
    'BUG: problem_user cannot remove an added item from the inventory page',
    { tag: ['@regression'] },
    async ({ page }) => {
      // Mark this test as expected to fail with a clear bug note
      test.fail(
        true,
        'Known Sauce Demo defect for problem_user: clicking Remove on the inventory page does not remove the item.',
      );

      // Create InventoryPage instance
      const inventoryPage = new InventoryPage(page);

      // Open inventory page
      await inventoryPage.goto();
      // Add backpack to cart
      await inventoryPage.addItem(sauceProducts.backpack.slug);
      // Confirm badge shows 1
      await expect(inventoryPage.cartBadge).toHaveText('1');

      // Attempt to remove the backpack (this fails due to the app bug)
      await inventoryPage.removeItem(sauceProducts.backpack.slug);
      // Expect badge to disappear once removed
      await expect(inventoryPage.cartBadge).toBeHidden();
    },
  );
});
