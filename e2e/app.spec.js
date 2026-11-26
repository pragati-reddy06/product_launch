import { test, expect } from '@playwright/test';

test.describe('PreOrder India E2E Flow', () => {
  test('home page renders hero and navigates to campaign detail', async ({ page }) => {
    // 1. Visit homepage
    await page.goto('/');

    // 2. Expect hero headline to be visible
    const heroTitle = page.locator('h1');
    await expect(heroTitle).toContainText('Back the Next Big');
    await expect(heroTitle).toContainText('Indian Product');

    // 3. Check navbar logo and links
    await expect(page.locator('text=PreOrder India 🚀')).toBeVisible();
    await expect(page.locator('nav >> text=Home')).toBeVisible();

    // 4. Check for campaign cards inside main content (avoiding /campaigns/new in nav)
    const campaignCardLink = page.locator('section a[href^="/campaigns/"]').first();
    await expect(campaignCardLink).toBeVisible({ timeout: 10000 });
    await campaignCardLink.click();

    // 5. Verify Campaign Detail page loaded
    await expect(page.locator('text=← Back to Campaigns')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Pre-orders', { exact: true })).toBeVisible();
    await expect(page.getByText('Target', { exact: true })).toBeVisible();
  });
});
