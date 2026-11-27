import { expect, test } from '@playwright/test';

test.describe('Language', () => {
  test('starts in the browser language and remembers the choice', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Log in · TaskMate');

    await page.getByRole('button', { name: 'FR' }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.getByRole('button', { name: 'FR' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveTitle('Connexion · TaskMate');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });

  test('uses French for a French browser', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'fr-FR' });
    const page = await context.newPage();

    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
    await context.close();
  });

  test('shows a translated page for unknown addresses', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
