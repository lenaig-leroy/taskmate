import { expect, test } from '@playwright/test';
import { createUser, openLoggedIn, taskCard, toggleTask } from './helpers';

test.describe('Tasks', () => {
  test.beforeEach(async ({ page, request }) => {
    await openLoggedIn(page, await createUser(request));
    await expect(page.getByText('No tasks to show.')).toBeVisible();
  });

  const addTask = async (page: import('@playwright/test').Page, title: string) => {
    await page.getByRole('button', { name: 'Add a task' }).click();
    const dialog = page.getByRole('dialog', { name: 'New task' });
    await expect(dialog.getByRole('textbox', { name: 'Title' })).toBeFocused();
    await dialog.getByRole('textbox', { name: 'Title' }).fill(title);
    await dialog.getByRole('button', { name: 'Create task' }).click();
    await expect(dialog).toBeHidden();
  };

  test('creates, edits, completes and deletes a task', async ({ page }) => {
    // Create
    await page.getByRole('button', { name: 'Add a task' }).click();
    const dialog = page.getByRole('dialog', { name: 'New task' });
    await dialog.getByRole('textbox', { name: 'Title' }).fill('Prepare the demo');
    await dialog.getByRole('combobox', { name: 'Priority' }).selectOption('high');
    await dialog.getByLabel('Due date').fill('2030-01-15');
    await dialog.getByRole('button', { name: 'Create task' }).click();

    const card = taskCard(page, 'Prepare the demo');
    await expect(card).toContainText('High');
    await expect(card).toContainText('Jan 15, 2030');
    await expect(page.getByText('1 task', { exact: true })).toBeVisible();

    // Edit
    await card.getByRole('button', { name: 'Edit' }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit task' });
    await editDialog.getByRole('textbox', { name: 'Title' }).fill('Prepare the live demo');
    await editDialog.getByRole('button', { name: 'Save' }).click();
    const edited = taskCard(page, 'Prepare the live demo');
    await expect(edited).toBeVisible();

    // Complete: still done after a reload, so it was saved by the API
    await toggleTask(page, 'Prepare the live demo');
    await expect(edited).toContainText('Done');
    await page.reload();
    await expect(taskCard(page, 'Prepare the live demo').getByRole('checkbox')).toBeChecked();

    // Delete, after confirmation
    await taskCard(page, 'Prepare the live demo').getByRole('button', { name: 'Delete' }).click();
    const confirm = page.getByRole('alertdialog', { name: 'Delete task' });
    await expect(confirm).toContainText('Prepare the live demo');
    await confirm.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('No tasks to show.')).toBeVisible();
  });

  test('refuses a task without a title', async ({ page }) => {
    await page.getByRole('button', { name: 'Add a task' }).click();
    const dialog = page.getByRole('dialog', { name: 'New task' });
    await dialog.getByRole('button', { name: 'Create task' }).click();

    await expect(dialog.getByRole('alert')).toHaveText('Title is required');
  });

  test('closes the dialogs with Escape, without deleting anything', async ({ page }) => {
    await addTask(page, 'Keep me');

    await taskCard(page, 'Keep me').getByRole('button', { name: 'Delete' }).click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(confirm).toBeHidden();
    await expect(taskCard(page, 'Keep me')).toBeVisible();
  });

  test('filters by status and searches by title', async ({ page }) => {
    await addTask(page, 'Write the README');
    await addTask(page, 'Deploy the app');
    await addTask(page, 'Write the tests');
    await toggleTask(page, 'Deploy the app');
    await expect(taskCard(page, 'Deploy the app')).toContainText('Done');

    await page.getByRole('button', { name: 'To do' }).click();
    await expect(page.locator('.task-card')).toHaveCount(2);

    await page.getByRole('textbox', { name: 'Search for a task' }).fill('readme');
    await expect(page.locator('.task-card')).toHaveCount(1);
    await expect(taskCard(page, 'Write the README')).toBeVisible();

    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByText('No tasks to show.')).toBeVisible();
  });
});
