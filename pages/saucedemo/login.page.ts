// Import Page and Locator types from Playwright
import { Locator, Page } from '@playwright/test';

// Page Object for the Sauce Demo Login page
export class LoginPage {
  // Store the Playwright Page object
  readonly page: Page;
  // Locator for the username input box
  readonly usernameInput: Locator;
  // Locator for the password input box
  readonly passwordInput: Locator;
  // Locator for the Login button
  readonly loginButton: Locator;
  // Locator for the error message banner
  readonly errorMessage: Locator;

  // Constructor runs when we create "new LoginPage(page)"
  constructor(page: Page) {
    // Save page on this instance
    this.page = page;
    // Find username box using its placeholder text (built-in locator)
    this.usernameInput = page.getByPlaceholder('Username');
    // Find password box using its placeholder text (built-in locator)
    this.passwordInput = page.getByPlaceholder('Password');
    // Find Login button using its ARIA role and accessible name (built-in locator)
    this.loginButton = page.getByRole('button', { name: 'Login' });
    // Find error banner using its ARIA alert role (built-in locator)
    this.errorMessage = page.getByRole('alert');
  }

  // Open the login page using baseURL from playwright.config.ts
  async goto(): Promise<void> {
    // Navigate to "/"
    await this.page.goto('/');
  }

  // Fill username, password, and click Login
  async login(username: string, password: string): Promise<void> {
    // Type the username
    await this.usernameInput.fill(username);
    // Type the password
    await this.passwordInput.fill(password);
    // Click the Login button
    await this.loginButton.click();
  }
}
