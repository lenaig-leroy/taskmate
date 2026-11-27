import { APIRequestContext, Page, expect } from '@playwright/test';
import { API_URL } from './urls';

// Demo account created by the reset (backend/database/scripts/fixtures.js). Only read, never changed.
export const DEMO = { email: 'john@example.com', password: 'secret' };

interface Session {
  token: string;
  user: { id: number; username: string; email: string };
}

// A new account for each test that changes data: tests never depend on each other
export async function createUser(request: APIRequestContext): Promise<Session> {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const res = await request.post(`${API_URL}/auth/register`, {
    data: { username: `user${id}`, email: `user${id}@example.com`, password: 'secret123' },
  });
  expect(res.ok()).toBe(true);
  return res.json();
}

// Opens the app already logged in, without going through the login form
export async function openLoggedIn(page: Page, session: Session, path = '/tasks') {
  await page.addInitScript(({ token, user }) => {
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('user', JSON.stringify(user));
  }, session);
  await page.goto(path);
}

export async function logInWithForm(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
}

export const taskCard = (page: Page, title: string) =>
  page.locator('.task-card').filter({ hasText: title });

// The real checkbox is hidden behind a drawn one (.checkbox-custom): click what the user sees
export const toggleTask = (page: Page, title: string) =>
  taskCard(page, title).locator('.checkbox-custom').click();
