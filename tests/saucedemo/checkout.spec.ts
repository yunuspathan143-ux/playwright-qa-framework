// Import our custom fixture (defaults to standard_user storageState)
import { test, expect } from '../../fixtures/sauce-auth.fixture';
// Import Page Objects
import { InventoryPage } from '../../pages/saucedemo/inventory.page';
import { CartPage } from '../../pages/saucedemo/cart.page';
import { CheckoutPage } from '../../pages/saucedemo/checkout.page';
// Import test data
import { checkoutCustomer, sauceProducts } from '../../test-data/saucedemo.data';

// Group cart and checkout tests together
test.describe('Sauce Demo - Cart & Checkout', () => {
  // Test 7: Complete end-to-end purchase flow
  test('completes an end-to-end purchase', { tag: ['@smoke', '@regression'] }, async ({ page }) => {
    // Create page objects
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    // Open inventory page (logged in via storageState)
    await inventoryPage.goto();
    // Add backpack to cart
    await inventoryPage.addItem(sauceProducts.backpack.slug);
    // Go to cart
    await inventoryPage.openCart();

    // Verify 1 item is in the cart
    await expect(cartPage.cartItems).toHaveCount(1);
    // Click Checkout
    await cartPage.proceedToCheckout();

    // Fill shipping info and continue
    await checkoutPage.fillShippingInfo(
      checkoutCustomer.firstName,
      checkoutCustomer.lastName,
      checkoutCustomer.postalCode,
    );
    await checkoutPage.continue();

    // Finish the order
    await checkoutPage.finishOrder();

    // Verify the order confirmation message is displayed
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  // Test 8: Missing required shipping field shows validation error
  test(
    'shows validation error when checkout form is incomplete',
    { tag: ['@regression'] },
    async ({ page }) => {
      // Create page objects
      const inventoryPage = new InventoryPage(page);
      const cartPage = new CartPage(page);
      const checkoutPage = new CheckoutPage(page);

      // Open inventory page and add an item
      await inventoryPage.goto();
      await inventoryPage.addItem(sauceProducts.backpack.slug);
      await inventoryPage.openCart();
      await cartPage.proceedToCheckout();

      // Submit checkout form without filling First Name
      await checkoutPage.fillShippingInfo(
        '',
        checkoutCustomer.lastName,
        checkoutCustomer.postalCode,
      );
      await checkoutPage.continue();

      // Verify validation error appears
      await expect(checkoutPage.errorMessage).toBeVisible();
      await expect(checkoutPage.errorMessage).toContainText('First Name is required');
    },
  );
});
