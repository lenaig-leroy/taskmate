import { expect, test } from '@playwright/test';
import { createUser, openLoggedIn } from './helpers';

test.describe('Accessibility', () => {
  test('offers keyboard users a link to skip the navbar', async ({ page }) => {
    await page.goto('/');
    // Wait for Angular to display the page before pressing Tab
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.keyboard.press('Tab');

    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('links validation errors to their field', async ({ page }) => {
    await page.goto('/login');
    const email = page.getByRole('textbox', { name: 'Email' });

    await email.fill('not-an-email');
    await email.blur();

    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription('Email must be valid');
  });

  test('names each task button after its task', async ({ page, request }) => {
    await openLoggedIn(page, await createUser(request));
    await page.getByRole('button', { name: 'Add a task' }).click();
    await page.getByRole('textbox', { name: 'Title' }).fill('Write the tests');
    await page.getByRole('button', { name: 'Create task' }).click();

    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Edit “Write the tests”' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Delete “Write the tests”' })).toBeVisible();
    await expect(page.getByText('1 task')).toHaveAttribute('aria-live', 'polite');
  });
});
