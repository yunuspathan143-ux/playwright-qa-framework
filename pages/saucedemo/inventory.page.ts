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
  // Locator for all product names on the page
  readonly itemNames: Locator;
  // Locator for all product prices on the page
  readonly itemPrices: Locator;
  // Locator for the shopping cart icon link
  readonly cartLink: Locator;
  // Locator for the number badge on the cart icon
  readonly cartBadge: Locator;

  // Constructor sets up all built-in locators
  constructor(page: Page) {
    // Save page on this instance
    this.page = page;
    // Find page title using data-test="title"
    this.pageTitle = page.getByTestId('title');
    // Find sort dropdown using data-test="product-sort-container"
    this.sortDropdown = page.getByTestId('product-sort-container');
    // Find all product name elements using data-test="inventory-item-name"
    this.itemNames = page.getByTestId('inventory-item-name');
    // Find all product price elements using data-test="inventory-item-price"
    this.itemPrices = page.getByTestId('inventory-item-price');
    // Find shopping cart link using data-test="shopping-cart-link"
    this.cartLink = page.getByTestId('shopping-cart-link');
    // Find shopping cart badge using data-test="shopping-cart-badge"
    this.cartBadge = page.getByTestId('shopping-cart-badge');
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

  // Add a product to the cart using its data-test slug (e.g., "sauce-labs-backpack")
  async addItem(itemSlug: string): Promise<void> {
    // Click the Add to cart button using getByTestId
    await this.page.getByTestId(`add-to-cart-${itemSlug}`).click();
  }

  // Remove a product from the cart using its data-test slug
  async removeItem(itemSlug: string): Promise<void> {
    // Click the Remove button using getByTestId
    await this.page.getByTestId(`remove-${itemSlug}`).click();
  }

  // Open the shopping cart page
  async openCart(): Promise<void> {
    // Click the cart icon link
    await this.cartLink.click();
  }

  // Return all visible product prices as numbers (for sorting checks)
  async getPricesAsNumbers(): Promise<number[]> {
    // Read the text of every price element (e.g., ["$29.99", "$9.99"])
    const priceTexts = await this.itemPrices.allTextContents();
    // Remove "$" and convert each string to a number
    return priceTexts.map((text) => Number(text.replace('$', '').trim()));
  }

  // Return all visible product names as strings
  async getItemNames(): Promise<string[]> {
    // Read the text of every product name element
    return this.itemNames.allTextContents();
  }
}
