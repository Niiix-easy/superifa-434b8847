import { test, expect } from '@playwright/test';

test('home page has title', async ({ page }) => {
  await page.goto('http://localhost:8080/');
  await expect(page).toHaveTitle(/SuperIfa/);
});

test('navigation to campaigns works', async ({ page }) => {
  await page.goto('http://localhost:8080/');
  await page.click('text=Campanhas');
  await expect(page).toHaveURL(/.*campanhas/);
});

test('login page elements', async ({ page }) => {
  await page.goto('http://localhost:8080/login');
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
});
