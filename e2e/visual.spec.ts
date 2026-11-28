// Visual regression tests: each page is compared with a reference screenshot (*-snapshots/).
// After an intended visual change: npm run e2e:update-screenshots, then check the new images.

import { Page, expect, test } from '@playwright/test';
import { DEMO, logInWithForm } from './helpers';

// Due dates are relative to today in the demo data, so their text and width change every day:
// they are made invisible (a mask would still follow their width)
const screenshot = (page: Page, name: string) =>
  expect(page).toHaveScreenshot(`${name}.png`, {
    fullPage: true,
    style: '.task-date { visibility: hidden; }',
    animations: 'disabled',
  });

test.describe('Visual regression', () => {
  // The footer shows the current year: the browser date is frozen so the images never get outdated
  test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-06-15T10:00:00')));

  test('logged-out pages', async ({ page }) => {
    for (const [path, name] of [
      ['/', 'home'],
      ['/login', 'login'],
      ['/register', 'register'],
      ['/this-page-does-not-exist', 'not-found'],
    ]) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await screenshot(page, name);
    }
  });

  test('demo account pages', async ({ page }) => {
    await logInWithForm(page, DEMO.email, DEMO.password);
    await expect(page.getByText('Finish the Angular project')).toBeVisible();
    await screenshot(page, 'tasks');

    await page.getByRole('button', { name: 'Add a task' }).click();
    await screenshot(page, 'task-dialog');
    await page.keyboard.press('Escape');

    await page.locator('.task-card').first().getByRole('button', { name: 'Delete' }).click();
    await screenshot(page, 'delete-dialog');
    await page.keyboard.press('Escape');

    await page.goto('/profile');
    await expect(page.getByRole('heading', { name: 'My profile' })).toBeVisible();
    await screenshot(page, 'profile');
  });
});
