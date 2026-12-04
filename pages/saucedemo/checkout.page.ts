// Import Page and Locator types from Playwright
import { Locator, Page } from '@playwright/test';

// Page Object for the Sauce Demo Checkout pages (Step 1, Step 2, and Complete)
export class CheckoutPage {
  // Store the Playwright Page object
  readonly page: Page;
  // Locator for First Name input
  readonly firstNameInput: Locator;
  // Locator for Last Name input
  readonly lastNameInput: Locator;
  // Locator for Zip/Postal Code input
  readonly postalCodeInput: Locator;
  // Locator for Continue button on Step 1
  readonly continueButton: Locator;
  // Locator for Finish button on Step 2
  readonly finishButton: Locator;
  // Locator for error banner on Step 1
  readonly errorMessage: Locator;
  // Locator for order confirmation heading on Complete page
  readonly completeHeader: Locator;

  // Constructor sets up all built-in locators
  constructor(page: Page) {
    // Save page on this instance
    this.page = page;
    // Find First Name field using its placeholder text
    this.firstNameInput = page.getByPlaceholder('First Name');
    // Find Last Name field using its placeholder text
    this.lastNameInput = page.getByPlaceholder('Last Name');
    // Find Zip/Postal Code field using its placeholder text
    this.postalCodeInput = page.getByPlaceholder('Zip/Postal Code');
    // Find Continue button using its ARIA role and name
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    // Find Finish button using its ARIA role and name
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    // Find error banner using its ARIA alert role (built-in locator)
    this.errorMessage = page.getByRole('alert');
    // Find confirmation heading using its heading role and text (built-in locator)
    this.completeHeader = page.getByRole('heading', { name: 'Thank you for your order!' });
  }

  // Fill customer shipping details on Checkout Step 1
  async fillShippingInfo(firstName: string, lastName: string, postalCode: string): Promise<void> {
    // Type first name
    await this.firstNameInput.fill(firstName);
    // Type last name
    await this.lastNameInput.fill(lastName);
    // Type postal code
    await this.postalCodeInput.fill(postalCode);
  }

  // Click Continue to move to Checkout Step 2
  async continue(): Promise<void> {
    // Click Continue button
    await this.continueButton.click();
  }

  // Click Finish to place the order
  async finishOrder(): Promise<void> {
    // Click Finish button
    await this.finishButton.click();
  }
}
