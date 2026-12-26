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
test('pixel da página principal só mede após permissão e cobre filmes, opções e contato',async({page})=>{
  await page.route('https://connect.facebook.net/**',r=>r.fulfill({contentType:'text/javascript',body:''}));
  await page.goto('/');
  expect(await page.evaluate(()=>typeof window.fbq)).toBe('undefined');
  await page.locator('[data-meta-inline-accept]').click();
  const names=()=>page.evaluate(()=>window.fbq.queue.map(a=>Array.from(a).filter(x=>typeof x==='string'||typeof x==='object').map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')).join('\n'));
  // O filme de teste pode não decodificar em todo navegador: simula a reprodução.
  await page.locator('video[data-film="navegadora-ilha"]').dispatchEvent('playing');
  await expect.poll(names).toContain('LumeviaFilmStarted {"film":"navegadora-ilha","placement":"portfolio","product":"lumevia","content_category":"lumevia"}');
  await page.evaluate(()=>{for(const s of ['.film a[data-example="infantil-safari"]','a[data-format="interativo"]']){const a=document.querySelector(s);a.addEventListener('click',e=>e.preventDefault(),{once:true});a.click()}});
  const log=await names();
  expect(log).toContain('LumeviaThemeContactClicked {"film":"infantil-safari","product":"lumevia","content_category":"lumevia"}');
  expect(log).toContain('LumeviaFormatSelected {"format":"interativo","source":"pricing","product":"lumevia","content_category":"lumevia"}');
  expect(log).toContain('Contact');
  expect(log).not.toContain('wa.me');
});
