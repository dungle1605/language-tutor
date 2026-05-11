import { test, expect } from '@playwright/test';

test.describe('Practice Room Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test('can navigate to room entry screen', async ({ page }) => {
    // Click "Join a Practice Room"
    await page.getByRole('button', { name: '👥 Join a Practice Room' }).click();

    // Verify Room Entry Screen
    await expect(page.getByRole('heading', { name: '👥 Practice Room' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create Room', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Join Room', exact: true })).toBeVisible();
  });

  test('validates inputs when creating a room', async ({ page }) => {
    await page.getByRole('button', { name: '👥 Join a Practice Room' }).click();

    // Make sure we are on the Create tab
    await page.getByRole('button', { name: 'Create Room', exact: true }).click();

    // Attempt to create without name
    await page.getByRole('button', { name: '🚀 Create Room' }).click();

    // Verify validation error
    await expect(page.getByText('Please enter your name.')).toBeVisible();
  });

  test('validates inputs when joining a room', async ({ page }) => {
    await page.getByRole('button', { name: '👥 Join a Practice Room' }).click();

    // Switch to Join mode
    await page.getByRole('button', { name: 'Join Room', exact: true }).click();

    // Attempt to join without name
    await page.getByRole('button', { name: '🚪 Join Room' }).click();
    await expect(page.getByText('Please enter your name.')).toBeVisible();

    // Fill name but not room code
    await page.getByPlaceholder('Enter your name...').fill('TestUser');
    await page.getByRole('button', { name: '🚪 Join Room' }).click();
    await expect(page.getByText('Please enter the room code.')).toBeVisible();
  });

  // Note: We avoid testing the full creating room -> joining room API flow 
  // without a proper mock of the DB to avoid flaky tests, but we can test
  // the client-side validation logic successfully above.
});
