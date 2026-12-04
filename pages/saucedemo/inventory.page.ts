// Import Page and Locator types from Playwright
import { Locator, Page } from '@playwright/test';

// Page Object for the Sauce Demo Inventory (Products) page
export class InventoryPage {
  // Store the Playwright Page object
  readonly page: Page;
  // Locator for the page heading ("Products")
  readonly pageTitle: Locator;
  // Locator for the sort dropdown
  readonly sortDropdown: Locator;
  // Locator for all product prices on the page
  readonly itemPrices: Locator;
  // Locator for the shopping cart link/badge showing item count
  readonly cartBadge: Locator;
  // Locator for all "Add to cart" buttons on the page
  readonly addToCartButtons: Locator;
  // Locator for all "Remove" buttons on the page
  readonly removeButtons: Locator;

  // Constructor sets up only built-in locators (getByRole, getByText)
  constructor(page: Page) {
    // Save page on this instance
    this.page = page;
    // Find page title using its visible text
    this.pageTitle = page.getByText('Products');
    // Find sort dropdown using its ARIA combobox role
    this.sortDropdown = page.getByRole('combobox');
    // Find all product price elements using price text pattern
    this.itemPrices = page.getByText(/^\$\d+\.\d{2}$/);
    // Find shopping cart badge using its numeric text (built-in getByText locator)
    this.cartBadge = page.getByText(/^\d+$/);
    // Find all "Add to cart" buttons using their ARIA button role and name
    this.addToCartButtons = page.getByRole('button', { name: 'Add to cart' });
    // Find all "Remove" buttons using their ARIA button role and name
    this.removeButtons = page.getByRole('button', { name: 'Remove' });
  }

  // Open the inventory page directly
  async goto(): Promise<void> {
    // Navigate to /inventory.html
    await this.page.goto('/inventory.html');
  }

  // Select a sorting option by its value (for example: "lohi", "hilo", "az", "za")
  async sortBy(optionValue: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    // Choose the option in the dropdown
    await this.sortDropdown.selectOption(optionValue);
  }

  // Add the first available product to the cart
  async addFirstItem(): Promise<void> {
    // Click the first "Add to cart" button
    await this.addToCartButtons.first().click();
  }

  // Remove the first added product from the cart
  async removeFirstItem(): Promise<void> {
    // Click the first "Remove" button
    await this.removeButtons.first().click();
  }

  // Open the shopping cart page by clicking the cart link
  async openCart(): Promise<void> {
    // Click the cart link showing the item count
    await this.cartBadge.click();
  }

  // Return all visible product prices as numbers (for sorting checks)
  async getPricesAsNumbers(): Promise<number[]> {
    // Read the text of every price element (e.g., ["$29.99", "$9.99"])
    const priceTexts = await this.itemPrices.allTextContents();
    // Remove "$" and convert each string to a number
    return priceTexts.map((text) => Number(text.replace('$', '').trim()));
  }
}
