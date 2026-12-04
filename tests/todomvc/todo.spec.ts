// Import standard Playwright test and expect (TodoMVC needs no login)
import { test, expect } from '@playwright/test';
// Import TodoPage page object
import { TodoPage } from '../../pages/todomvc/todo.page';

// Group TodoMVC tests together
test.describe('TodoMVC', () => {
  // Test 1: Add new todo items
  test('adds new todo items to the list', { tag: ['@smoke', '@regression'] }, async ({ page }) => {
    // Create TodoPage instance
    const todoPage = new TodoPage(page);

    // Open TodoMVC
    await todoPage.goto();
    // Add two items
    await todoPage.addTodo('Buy milk');
    await todoPage.addTodo('Write Playwright tests');

    // Verify both items appear in order
    await expect(todoPage.todoTitles).toHaveText(['Buy milk', 'Write Playwright tests']);
  });

  // Test 2: Mark a todo as completed
  test('marks a todo item as completed', { tag: ['@smoke', '@regression'] }, async ({ page }) => {
    // Create TodoPage instance
    const todoPage = new TodoPage(page);

    // Open TodoMVC and add one item
    await todoPage.goto();
    await todoPage.addTodo('Learn TypeScript');

    // Toggle the item checkbox
    await todoPage.toggleTodo('Learn TypeScript');

    // Verify the checkbox is now checked
    const checkbox = page
      .getByRole('listitem')
      .filter({ hasText: 'Learn TypeScript' })
      .getByRole('checkbox');
    await expect(checkbox).toBeChecked();
  });

  // Test 3: Filter between Active and Completed todos
  test('filters active and completed todos', { tag: ['@regression'] }, async ({ page }) => {
    // Create TodoPage instance
    const todoPage = new TodoPage(page);

    // Open TodoMVC and add two items
    await todoPage.goto();
    await todoPage.addTodo('Active task');
    await todoPage.addTodo('Done task');
    // Complete only the second item
    await todoPage.toggleTodo('Done task');

    // Switch to Active filter and verify only Active task is shown
    await todoPage.filterActive();
    await expect(todoPage.todoTitles).toHaveText(['Active task']);

    // Switch to Completed filter and verify only Done task is shown
    await todoPage.filterCompleted();
    await expect(todoPage.todoTitles).toHaveText(['Done task']);
  });

  // Test 4: Clear completed todos
  test('clears completed todos from the list', { tag: ['@regression'] }, async ({ page }) => {
    // Create TodoPage instance
    const todoPage = new TodoPage(page);

    // Open TodoMVC and add two items
    await todoPage.goto();
    await todoPage.addTodo('Keep me');
    await todoPage.addTodo('Remove me');
    // Complete the second item
    await todoPage.toggleTodo('Remove me');

    // Click Clear completed
    await todoPage.clearCompleted();

    // Verify only the active item remains
    await expect(todoPage.todoTitles).toHaveText(['Keep me']);
  });
});
