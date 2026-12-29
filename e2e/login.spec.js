import { test, expect } from '@playwright/test';
import process from 'node:process';

// Credentials for a dedicated, least-privilege test account. They are read
// from the environment (GitHub Actions secrets E2E_EMAIL / E2E_PASSWORD in CI,
// or exported locally) and must never be committed.
const STUDENT_EMAIL = process.env.E2E_EMAIL;
const STUDENT_PASSWORD = process.env.E2E_PASSWORD;

test('student can log in and reach the dashboard', async ({ page }) => {
  test.skip(
    !STUDENT_EMAIL || !STUDENT_PASSWORD,
    'Set E2E_EMAIL and E2E_PASSWORD to run the login e2e test.',
  );

  await page.goto('/login');
  await page.fill('input[type="email"]', STUDENT_EMAIL);
  await page.fill('input[type="password"]', STUDENT_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard**', { timeout: 15_000 });
  await expect(page).toHaveURL(/dashboard/);
});
