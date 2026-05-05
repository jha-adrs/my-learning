import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const sample = readFileSync('e2e/fixtures/sample-track.json', 'utf-8');

test('import via custom path, track items, persist on reload', async ({ page }) => {
  // login
  await page.goto('/login');
  await page.getByLabel('Password').fill('e2epass');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // open wizard, pick custom
  await page.getByRole('link', { name: 'New Track' }).first().click();
  await page.getByRole('button', { name: /Custom/i }).click();

  // paste JSON, import
  await page.getByPlaceholder(/Paste JSON/).fill(sample);
  await page.getByRole('button', { name: 'Import' }).click();

  // we should land on the new track detail
  await expect(page.getByRole('heading', { name: 'E2E Test Track' })).toBeVisible();

  // click first status pill, expect "In progress"
  const firstPill = page.getByRole('button', { name: /Status:/ }).first();
  await firstPill.click();
  await expect(firstPill).toHaveText(/In progress/);

  // reload, ensure persistence
  await page.reload();
  await expect(page.getByRole('button', { name: /Status:/ }).first()).toHaveText(/In progress/);
});
