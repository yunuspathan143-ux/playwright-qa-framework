// Import our custom fixture (defaults to standard_user storageState)
import { test, expect } from '../../fixtures/sauce-auth.fixture';
// Import InventoryPage page object
import { InventoryPage } from '../../pages/saucedemo/inventory.page';
// Import product test data
import { sauceProducts } from '../../test-data/saucedemo.data';

// Group inventory tests together
test.describe('Sauce Demo - Inventory', () => {
  // Test 5: Sorting products by price low-to-high orders prices ascending
  test('sorts products by price from low to high', { tag: ['@regression'] }, async ({ page }) => {
    // Create InventoryPage instance
    const inventoryPage = new InventoryPage(page);

    // Go directly to inventory page (already logged in via storageState fixture)
    await inventoryPage.goto();
    // Select "Price (low to high)" option
    await inventoryPage.sortBy('lohi');

    // Read all displayed prices as numbers
    const prices = await inventoryPage.getPricesAsNumbers();
    // Create a sorted copy of the prices array (lowest to highest)
    const expectedSorted = [...prices].sort((a, b) => a - b);

    // Verify the displayed prices match the sorted order
    expect(prices).toEqual(expectedSorted);
  });

  // Test 6: Adding and removing items updates the shopping cart badge
  test(
    'adds and removes items from inventory',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
      // Create InventoryPage instance
      const inventoryPage = new InventoryPage(page);

      // Go directly to inventory page
      await inventoryPage.goto();
      // Add two products to the cart
      await inventoryPage.addItem(sauceProducts.backpack.slug);
      await inventoryPage.addItem(sauceProducts.bikeLight.slug);

      // Verify cart badge shows 2
      await expect(inventoryPage.cartBadge).toHaveText('2');

      // Remove one product
      await inventoryPage.removeItem(sauceProducts.backpack.slug);

      // Verify cart badge updates to 1
      await expect(inventoryPage.cartBadge).toHaveText('1');
    },
  );
});
