// Import our custom fixture (with role support) and expect
import { test, expect } from '../../fixtures/sauce-auth.fixture';
// Import Page Objects
import { LoginPage } from '../../pages/saucedemo/login.page';
import { InventoryPage } from '../../pages/saucedemo/inventory.page';
// Import test data
import { sauceUsers } from '../../test-data/saucedemo.data';

// Use 'guest' role so every test in this file starts logged out
test.use({ role: 'guest' });

// Group all authentication and access tests together
test.describe('Sauce Demo - Authentication', () => {
  // Test 1: Valid login redirects to inventory page
  test(
    'logs in successfully with valid credentials',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
      // Create page objects
      const loginPage = new LoginPage(page);
      const inventoryPage = new InventoryPage(page);

      // Open the login page
      await loginPage.goto();
      // Log in with standard_user
      await loginPage.login(sauceUsers.standard.username, sauceUsers.standard.password);

      // Verify URL changed to inventory.html
      await expect(page).toHaveURL(/inventory\.html/);
      // Verify the "Products" heading is visible
      await expect(inventoryPage.pageTitle).toHaveText('Products');
    },
  );

  // Test 2: Invalid password shows an error message
  test('shows error for invalid credentials', { tag: ['@regression'] }, async ({ page }) => {
    // Create LoginPage instance
    const loginPage = new LoginPage(page);

    // Open the login page
    await loginPage.goto();
    // Try logging in with a wrong password
    await loginPage.login(sauceUsers.standard.username, 'wrong_password');

    // Verify the error banner is visible and mentions invalid credentials
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username and password do not match');
  });

  // Test 3: Locked-out user cannot log in
  test('blocks locked-out user from logging in', { tag: ['@regression'] }, async ({ page }) => {
    // Create LoginPage instance
    const loginPage = new LoginPage(page);

    // Open the login page
    await loginPage.goto();
    // Try logging in as locked_out_user
    await loginPage.login(sauceUsers.lockedOut.username, sauceUsers.lockedOut.password);

    // Verify the locked-out error message is shown
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out');
  });

  // Test 4: Opening a protected page while logged out redirects back to login
  test(
    'blocks access to protected inventory URL when logged out',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
      // Create LoginPage and InventoryPage instances
      const loginPage = new LoginPage(page);
      const inventoryPage = new InventoryPage(page);

      // Try to open /inventory.html directly without logging in
      await inventoryPage.goto();

      // Verify user is redirected to the login page and shown an error
      await expect(page).toHaveURL(/saucedemo\.com\/?$/);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toContainText(
        "You can only access '/inventory.html' when you are logged in",
      );
    },
  );
});
