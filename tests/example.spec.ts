import { test, expect } from '@playwright/test';

test('homepage has expected title and can enter offline mode', async ({ page }) => {
  await page.goto('/');

  // Verify the page title
  await expect(page).toHaveTitle(/Luna — AI English Tutor/);

  // Check if main header of welcome screen is visible
  await expect(page.getByRole('heading', { name: 'Meet Luna' })).toBeVisible();

  // Click continue without key
  await page.getByRole('button', { name: 'Continue without key' }).click();

  // Check if Start Conversation button is visible on the Tutor page
  await expect(page.getByRole('button', { name: /Start Conversation/i })).toBeVisible();
});
