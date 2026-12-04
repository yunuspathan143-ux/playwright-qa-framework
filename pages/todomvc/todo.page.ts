// Import Page and Locator types from Playwright
import { Locator, Page } from '@playwright/test';

// Page Object for the TodoMVC application
export class TodoPage {
  // Store the Playwright Page object
  readonly page: Page;
  // Locator for the "What needs to be done?" input box
  readonly newTodoInput: Locator;
  // Locator for all todo title labels
  readonly todoTitles: Locator;
  // Locator for the "Active" filter link
  readonly activeFilterLink: Locator;
  // Locator for the "Completed" filter link
  readonly completedFilterLink: Locator;
  // Locator for the "Clear completed" button
  readonly clearCompletedButton: Locator;

  // Constructor sets up all built-in locators
  constructor(page: Page) {
    // Save page on this instance
    this.page = page;
    // Find input box using its placeholder text (built-in locator)
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    // Find only todo list items (excluding All/Active/Completed filter items) using built-in roles
    this.todoTitles = page.getByRole('listitem').filter({ has: page.getByRole('checkbox') });
    // Find "Active" filter link using its ARIA role and name
    this.activeFilterLink = page.getByRole('link', { name: 'Active' });
    // Find "Completed" filter link using its ARIA role and name
    this.completedFilterLink = page.getByRole('link', { name: 'Completed' });
    // Find "Clear completed" button using its ARIA role and name
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
  }

  // Open the TodoMVC page using baseURL from config/apps.ts
  async goto(): Promise<void> {
    // Navigate to "" so Playwright uses the full baseURL path (/todomvc)
    await this.page.goto('');
  }

  // Add a single todo item by typing text and pressing Enter
  async addTodo(title: string): Promise<void> {
    // Fill the input box
    await this.newTodoInput.fill(title);
    // Press Enter to add the todo
    await this.newTodoInput.press('Enter');
  }

  // Mark a todo item as completed (or uncompleted) by clicking its checkbox
  async toggleTodo(title: string): Promise<void> {
    // Find the list item containing the todo text, then find its checkbox role
    const checkbox = this.page
      .getByRole('listitem')
      .filter({ hasText: title })
      .getByRole('checkbox');
    // Click the checkbox
    await checkbox.click();
  }

  // Filter the list to show only active todos
  async filterActive(): Promise<void> {
    // Click the Active link
    await this.activeFilterLink.click();
  }

  // Filter the list to show only completed todos
  async filterCompleted(): Promise<void> {
    // Click the Completed link
    await this.completedFilterLink.click();
  }

  // Remove all completed todos
  async clearCompleted(): Promise<void> {
    // Click Clear completed button
    await this.clearCompletedButton.click();
  }
}
