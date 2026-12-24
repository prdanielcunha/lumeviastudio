import {test,expect} from '@playwright/test';
const official='https://connect.millionsnest.com/api/core/support/contact?product=lumevia&source=website&topic=sales&open=1';
test('página principal leva todos os contatos ao Connect e não rola na horizontal',async({page})=>{
  await page.goto('/');
  const links=page.locator('a[data-contact-channel="whatsapp"]');
  expect(await links.count()).toBeGreaterThanOrEqual(10);
  for(const href of await links.evaluateAll(a=>a.map(x=>x.getAttribute('href'))))expect(href).toBe(official);
  await expect(page.locator('[data-price="cinema"]')).toContainText('R$');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('link antigo /festa/ preserva o filme do anúncio',async({page})=>{
  await page.goto('/festa/?v=mar');
  await expect(page).toHaveURL(/\/\?v=mar$/);
  await expect(page.locator('#film')).toHaveAttribute('src',/sereinha-fundo-do-mar/);
});
