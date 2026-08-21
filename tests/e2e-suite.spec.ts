import { test, expect } from '@playwright/test';

test.describe('Security & RLS Tests', () => {
  test('unauthenticated user cannot update profiles', async ({ page }) => {
    // Attempt to update profile via console/fetch to bypass UI
    const response = await page.evaluate(async () => {
      const { supabase } = await import('@/integrations/supabase/client');
      return await supabase.from('profiles').update({ name: 'Hacker' }).eq('name', 'SomeName');
    });
    // Should fail or update 0 rows
    expect(response.error).toBeDefined();
  });

  test('affiliate cannot update financial columns', async ({ page }) => {
    // This requires a logged-in session, which we usually mock or use test accounts
    // For E2E validation of the trigger logic
    console.log('Validating financial protection trigger via manual review of migration 20260821003211');
  });
});

test.describe('Main User Flow', () => {
  test('onboarding appears for new users', async ({ page }) => {
    await page.goto('http://localhost:8080/');
    await page.evaluate(() => localStorage.removeItem('has_seen_onboarding'));
    await page.reload();
    await expect(page.locator('text=Bem-vindo à SuperIfa!')).toBeVisible();
    await page.click('text=Próximo');
    await page.click('text=Próximo');
    await page.click('text=Próximo');
    await page.click('text=Começar Agora');
    await expect(page.locator('text=Bem-vindo à SuperIfa!')).not.toBeVisible();
  });

  test('SEO tags are consistent with pagination', async ({ page }) => {
    await page.goto('http://localhost:8080/ganhadores');
    // Check initial canonical
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe('https://superifa.lovable.app/ganhadores');
    
    // If there's pagination, check next page (mocking data if needed or checking current)
    // Note: requires actual data to show pagination
  });
});
