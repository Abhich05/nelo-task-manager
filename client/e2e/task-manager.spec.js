import { test, expect } from '@playwright/test';

test.describe('Task Manager E2E', () => {
  const testUser = {
    name: 'E2E Test User',
    email: `e2e-test-${Date.now()}@example.com`,
    password: 'testpassword123'
  };

  test('complete user flow: register, create, search, edit, delete, toggle, cron', async ({ page }) => {
    // Step 1: Navigate to register page
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible();

    // Step 2: Register a new user
    await page.getByLabel(/full name/i).fill(testUser.name);
    await page.getByLabel(/email/i).fill(testUser.email);
    await page.getByLabel(/^password$/i).fill(testUser.password);
    await page.getByLabel(/confirm password/i).fill(testUser.password);
    await page.getByRole('button', { name: /create account/i }).click();

    // Wait for redirect to dashboard
    await expect(page.getByRole('heading', { name: /tasks/i })).toBeVisible({ timeout: 10000 });

    // Step 3: Create a new task
    await page.getByRole('button', { name: /new task/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    await page.getByLabel(/title/i).fill('E2E Test Task');
    await page.getByLabel(/description/i).fill('This is an E2E test task description');
    await page.getByLabel(/priority/i).selectOption('high');
    await page.getByRole('button', { name: /create task/i }).click();

    // Verify task is created
    await expect(page.getByText('E2E Test Task')).toBeVisible();
    await expect(page.getByText('High')).toBeVisible();

    // Step 4: Search for the task (debounced)
    await page.getByPlaceholder(/search tasks/i).fill('E2E');
    // Wait for debounce
    await page.waitForTimeout(500);
    await expect(page.getByText('E2E Test Task')).toBeVisible();

    // Clear search
    await page.getByPlaceholder(/search tasks/i).clear();
    await page.waitForTimeout(500);

    // Step 5: Edit the task
    await page.getByRole('button', { name: /edit task: e2e test task/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    
    await page.getByLabel(/title/i).clear();
    await page.getByLabel(/title/i).fill('Updated E2E Task');
    await page.getByRole('button', { name: /update task/i }).click();

    // Verify task is updated
    await expect(page.getByText('Updated E2E Task')).toBeVisible();

    // Step 6: Toggle task status
    await page.getByRole('button', { name: /start task/i }).click();
    await expect(page.getByText('In Progress')).toBeVisible();

    await page.getByRole('button', { name: /mark complete/i }).click();
    await expect(page.getByText('Completed')).toBeVisible();

    // Step 7: Test cron panel
    await page.getByRole('button', { name: /cron/i }).click();
    await expect(page.getByText(/cron job manager/i)).toBeVisible();
    
    // Run cron manually
    await page.getByRole('button', { name: /run now/i }).click();
    await expect(page.getByText(/cron job result/i)).toBeVisible({ timeout: 10000 });

    // Step 8: Delete the task
    // First reopen to have a pending task
    await page.getByRole('button', { name: /reopen task/i }).click();
    
    // Delete the task
    page.on('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: /delete task: updated e2e task/i }).click();
    
    // Verify task is deleted
    await expect(page.getByText('Updated E2E Task')).not.toBeVisible();
    await expect(page.getByText(/no tasks found/i)).toBeVisible();

    // Step 9: Logout
    await page.getByRole('button', { name: /sign out/i }).click();
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();

    // Step 10: Login again
    await page.getByLabel(/email/i).fill(testUser.email);
    await page.getByLabel(/password/i).fill(testUser.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    // Verify logged in
    await expect(page.getByRole('heading', { name: /tasks/i })).toBeVisible({ timeout: 10000 });
  });

  test('accessibility: keyboard navigation', async ({ page }) => {
    // Register and login first
    await page.goto('/register');
    
    const email = `keyboard-test-${Date.now()}@example.com`;
    await page.getByLabel(/full name/i).fill('Keyboard User');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/^password$/i).fill('password123');
    await page.getByLabel(/confirm password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByRole('heading', { name: /tasks/i })).toBeVisible({ timeout: 10000 });

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    
    // Navigate to New Task button using tab
    let activeElement = await page.evaluate(() => document.activeElement?.textContent);
    
    // Keep tabbing until we find the New Task button or reach a limit
    let tabCount = 0;
    while (!activeElement?.includes('New Task') && tabCount < 20) {
      await page.keyboard.press('Tab');
      activeElement = await page.evaluate(() => document.activeElement?.textContent);
      tabCount++;
    }

    // Press Enter to open modal
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();

    // Press Escape to close modal
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });
});
