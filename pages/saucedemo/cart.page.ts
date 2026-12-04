// Import Page and Locator types from Playwright
import { Locator, Page } from '@playwright/test';

// Page Object for the Sauce Demo Shopping Cart page
export class CartPage {
  // Store the Playwright Page object
  readonly page: Page;
  // Locator for all items currently in the cart
  readonly cartItems: Locator;
  // Locator for all item prices in the cart
  readonly itemPrices: Locator;
  // Locator for the Checkout button
  readonly checkoutButton: Locator;
  // Locator for the Continue Shopping button
  readonly continueShoppingButton: Locator;

  // Constructor sets up all built-in locators
  constructor(page: Page) {
    // Save page on this instance
    this.page = page;
    // Find cart item rows using data-test="inventory-item"
    this.cartItems = page.getByTestId('inventory-item');
    // Find item prices using data-test="inventory-item-price"
    this.itemPrices = page.getByTestId('inventory-item-price');
    // Find Checkout button using its ARIA role and name
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    // Find Continue Shopping button using its ARIA role and name
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
  }

  // Open the cart page directly
  async goto(): Promise<void> {
    // Navigate to /cart.html
    await this.page.goto('/cart.html');
  }

  // Remove a specific item from the cart by its slug
  async removeItem(itemSlug: string): Promise<void> {
    // Click the Remove button using getByTestId
    await this.page.getByTestId(`remove-${itemSlug}`).click();
  }

  // Click the Checkout button to start checkout
  async proceedToCheckout(): Promise<void> {
    // Click Checkout
    await this.checkoutButton.click();
  }
}
