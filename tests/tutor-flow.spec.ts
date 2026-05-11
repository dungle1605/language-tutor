import { test, expect } from '@playwright/test';

test.describe('Tutor Selection and Offline Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear local storage to start fresh
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    // Reload page to apply empty local storage
    await page.reload();
  });

  test('can select Luna and start offline conversation', async ({ page }) => {
    // Verify the "Choose Your Tutor" page is visible
    await expect(page.getByRole('heading', { name: 'Choose Your Tutor' })).toBeVisible();

    // Select Luna (English Tutor)
    await page.locator('button').filter({ hasText: 'Luna' }).first().click();

    // Verify "Meet Luna" screen
    await expect(page.getByRole('heading', { name: 'Meet Luna' })).toBeVisible();

    // Choose to continue offline
    await page.getByRole('button', { name: 'Continue without key' }).click();

    // Verify we reached the Tutor Page
    await expect(page.getByText('Luna', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('English Tutor')).toBeVisible();

    // Start Conversation 
    const startButton = page.getByRole('button', { name: '✨ Start Conversation' });
    await expect(startButton).toBeVisible();
    await startButton.click();

    // After clicking start, the reset button should appear and mic should be visible
    await expect(page.getByTitle('Reset conversation')).toBeVisible();
  });

  test('can select Amélie and start offline conversation', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Choose Your Tutor' })).toBeVisible();

    // Select Amélie (French Tutor)
    await page.locator('button').filter({ hasText: 'Amélie' }).first().click();

    // Verify "Meet Amélie" screen
    await expect(page.getByRole('heading', { name: 'Meet Amélie' })).toBeVisible();

    await page.getByRole('button', { name: 'Continue without key' }).click();

    // Verify French Tutor page
    await expect(page.getByText('Amélie', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('French Tutor')).toBeVisible();
  });

  test('can switch tutors from the tutor page', async ({ page }) => {
    // Setup initial state: Luna selected, offline mode
    await page.locator('button').filter({ hasText: 'Luna' }).first().click();
    await page.getByRole('button', { name: 'Continue without key' }).click();
    
    // Switch Tutor
    await page.getByTitle('Switch tutor').click();

    // Should be back at tutor selection
    await expect(page.getByRole('heading', { name: 'Choose Your Tutor' })).toBeVisible();
  });

  test('can open API key modal', async ({ page }) => {
    // Setup initial state: Luna selected, offline mode
    await page.locator('button').filter({ hasText: 'Luna' }).first().click();
    await page.getByRole('button', { name: 'Continue without key' }).click();

    // Click Change API Key
    await page.getByTitle('Change API key').click();

    // Verify modal is open
    const modalHeading = page.getByRole('heading', { name: '🔑 Update API Key' });
    await expect(modalHeading).toBeVisible();

    // Cancel modal
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(modalHeading).not.toBeVisible();
  });
});
