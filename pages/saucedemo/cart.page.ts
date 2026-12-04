// Import Page and Locator types from Playwright
import { Locator, Page } from '@playwright/test';

// Page Object for the Sauce Demo Shopping Cart page
export class CartPage {
  // Store the Playwright Page object
  readonly page: Page;
  // Locator for all item prices in the cart
  readonly itemPrices: Locator;
  // Locator for all "Remove" buttons (one per item in the cart)
  readonly removeButtons: Locator;
  // Locator for the Checkout button
  readonly checkoutButton: Locator;
  // Locator for the Continue Shopping button
  readonly continueShoppingButton: Locator;

  // Constructor sets up only built-in locators (getByRole, getByText)
  constructor(page: Page) {
    // Save page on this instance
    this.page = page;
    // Find item prices using price text pattern
    this.itemPrices = page.getByText(/^\$\d+\.\d{2}$/);
    // Find "Remove" buttons using their ARIA button role and name
    this.removeButtons = page.getByRole('button', { name: 'Remove' });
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

  // Click the Checkout button to start checkout
  async proceedToCheckout(): Promise<void> {
    // Click Checkout
    await this.checkoutButton.click();
  }
}
