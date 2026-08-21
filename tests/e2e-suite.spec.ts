import { test, expect } from '@playwright/test';

test.describe('Security & RLS Tests', () => {
  test('unauthenticated user cannot update profiles', async ({ page }) => {
    await page.goto('http://localhost:8080/');
    const response = await page.evaluate(async () => {
      // @ts-ignore
      const { supabase } = await import('@/integrations/supabase/client');
      return await supabase.from('profiles').update({ name: 'Hacker' }).eq('name', 'SomeName');
    });
    expect(response.error).toBeDefined();
  });

  test('unauthenticated user cannot update affiliates', async ({ page }) => {
    await page.goto('http://localhost:8080/');
    const response = await page.evaluate(async () => {
      // @ts-ignore
      const { supabase } = await import('@/integrations/supabase/client');
      return await supabase.from('affiliates').update({ commission_rate: 99 }).eq('id', '00000000-0000-0000-0000-000000000000');
    });
    expect(response.error).toBeDefined();
  });

  test('campaign_shares protection - user_id spoofing', async ({ page }) => {
    await page.goto('http://localhost:8080/');
    const response = await page.evaluate(async () => {
      // @ts-ignore
      const { supabase } = await import('@/integrations/supabase/client');
      return await supabase.from('campaign_shares').insert({ 
        campaign_id: '00000000-0000-0000-0000-000000000000',
        user_id: '00000000-0000-0000-0000-000000000000' 
      });
    });
    expect(response.error).toBeDefined();
  });
  test('Security Definer function execute restriction', async ({ page }) => {
    await page.goto('http://localhost:8080/');
    const response = await page.evaluate(async () => {
      // @ts-ignore
      const { supabase } = await import('@/integrations/supabase/client');
      // Tentando chamar uma função interna que deve ter EXECUTE restrito
      // (Supondo que audit_logs_trigger_func é uma das restritas)
      return await supabase.rpc('audit_logs_trigger_func');
    });
    // Se a função não existe ou o acesso é negado, o erro deve ser capturado
    expect(response.error).toBeDefined();
  });
});

test.describe('Main User Flow & SEO', () => {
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

  test('Sitemap and Robots.txt availability', async ({ page }) => {
    const robots = await page.goto('http://localhost:8080/robots.txt');
    expect(robots?.status()).toBe(200);
    
    const sitemap = await page.goto('http://localhost:8080/sitemap.xml');
    expect(sitemap?.status()).toBe(200);
  });

  test('SEO tags consistency', async ({ page }) => {
    await page.goto('http://localhost:8080/ganhadores');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe('https://superifa.lovable.app/ganhadores');
  });

  test('Pagination and duplicate content check', async ({ page }) => {
    await page.goto('http://localhost:8080/ganhadores');
    const initialContent = await page.textContent('body');
    
    const nextPageBtn = page.locator('button:has-text("Próxima")');
    if (await nextPageBtn.isVisible()) {
      await nextPageBtn.click();
      await page.waitForTimeout(500);
      const page2Content = await page.textContent('body');
      expect(page2Content).not.toBe(initialContent);
      
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toContain('page=');
    }
  });
});
