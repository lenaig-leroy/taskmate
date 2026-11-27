import { expect, test } from '@playwright/test';
import { DEMO, logInWithForm, openLoggedIn } from './helpers';

test.describe('Authentication', () => {
  test('logs in with the demo account and shows its tasks', async ({ page }) => {
    await logInWithForm(page, DEMO.email, DEMO.password);

    await expect(page).toHaveURL('/tasks');
    await expect(page.getByRole('heading', { name: 'My tasks' })).toBeVisible();
    await expect(page.getByText('Finish the Angular project')).toBeVisible();
  });

  test('shows an error with a wrong password', async ({ page }) => {
    await logInWithForm(page, DEMO.email, 'wrong-password');

    await expect(page.getByRole('alert')).toHaveText('Incorrect email or password');
    await expect(page).toHaveURL('/login');
  });

  test('creates an account and starts with an empty task list', async ({ page }) => {
    const id = Date.now();
    await page.goto('/register');
    await page.getByRole('textbox', { name: 'Username' }).fill(`new${id}`);
    await page.getByRole('textbox', { name: 'Email' }).fill(`new${id}@example.com`);
    await page.getByRole('textbox', { name: 'Password', exact: true }).fill('secret123');
    await page.getByRole('textbox', { name: 'Confirm password' }).fill('secret123');
    await page.getByRole('button', { name: 'Create my account' }).click();

    await expect(page.getByText('Account created!')).toBeVisible();
    await expect(page).toHaveURL('/tasks');
    await expect(page.getByText('No tasks to show.')).toBeVisible();
  });

  test('logs out', async ({ page, isMobile }) => {
    await logInWithForm(page, DEMO.email, DEMO.password);
    await expect(page).toHaveURL('/tasks');

    if (isMobile) await page.getByRole('button', { name: 'Open or close the menu' }).click();
    await page.getByRole('button', { name: 'Log out' }).click();

    await expect(page).toHaveURL('/');
    await page.goto('/tasks');
    await expect(page).toHaveURL('/login'); // authGuard
  });

  test('sends logged-out visitors to the login page', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL('/login');
  });

  test('logs out and explains why when the session is no longer valid', async ({ page }) => {
    await openLoggedIn(page, {
      token: 'expired-or-forged-token',
      user: { id: 1, username: 'john', email: DEMO.email },
    });

    await expect(page).toHaveURL(/\/login\?sessionExpired=true/);
    await expect(page.getByRole('alert')).toHaveText(
      'Your session has expired, please log in again.'
    );
  });
});
