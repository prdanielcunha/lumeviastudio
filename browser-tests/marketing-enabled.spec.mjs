import {test,expect} from '@playwright/test';
test('produção habilitada exige health confirmado, consentimento e revogação; nunca envia dados da conversa',async({page})=>{
 const events=[];
 await page.route('**/api/healthz',r=>r.fulfill({json:{ok:true,service:'lumevia-api',release:'a'.repeat(40),marketingEnabled:true}}));
 await page.route('**/api/marketing/events',async r=>{events.push(r.request().postDataJSON());await r.fulfill({status:202,json:{ok:true}})});
 await page.route('**/',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('data-marketing-enabled="false"','data-marketing-enabled="true"')})});
 await page.goto('/catalogo/');
 await expect(page.locator('#marketing-preferences')).toBeVisible();
 await expect(page.locator('#marketing-consent')).toBeHidden();
 await expect(page.locator('#meta-pixel-consent')).toBeHidden();
 await page.locator('#marketing-preferences').click();
 await expect(page.locator('#marketing-consent')).toBeVisible();
 await expect.poll(()=>events.length).toBe(0);
 await page.locator('[data-metrics-no]').click();
 expect(events).toEqual([]);
 await page.locator('[data-metrics-yes]').click();
 await expect.poll(()=>events.some(x=>x.event==='visit')).toBe(true);
 await page.evaluate(()=>document.dispatchEvent(new Event('lumevia-reveal-complete')));
 await expect.poll(()=>events.some(x=>x.event==='reveal_completed')).toBe(true);
 await page.locator('[data-metrics-no]').click();
 await expect(page.locator('#quote-form')).toHaveCount(0);
 await page.evaluate(()=>{const a=document.querySelector('#whatsapp-direct');a.addEventListener('click',e=>e.preventDefault(),{once:true});a.click()});
 expect(events.some(x=>x.event==='quote_started')).toBe(false);
 for(const x of events){expect(Object.keys(x).sort()).toEqual(['event','version']);expect(x.version).toBe(1)}
});