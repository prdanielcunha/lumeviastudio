import {test,expect} from '@playwright/test';
test('mensuração desativada por padrão; opt-in, revogação e deduplicação',async({page})=>{
 const requests=[];
 page.on('request',request=>{if(request.url().includes('/api/marketing/events')||request.url().includes('/api/healthz'))requests.push(request.url())});
 await page.goto('/catalogo/#formatos');
 await expect(page.locator('#marketing-consent')).toBeHidden();
 expect(requests).toEqual([]);
 const events=await page.evaluate(async()=>{
  const {mountMarketingMetrics}=await import('/marketing-metrics.js?v=1');
  const out=[];
  const metrics=mountMarketingMetrics({send:async event=>out.push(event),locationPath:'/catalogo/'});
  metrics.record('film_started');
  document.querySelector('#marketing-preferences').click();
  document.querySelector('[data-metrics-yes]').click();
  metrics.record('film_started');metrics.record('film_started');
  document.dispatchEvent(new Event('lumevia-reveal-complete'));
  document.querySelector('[data-metrics-no]').click();
  metrics.record('whatsapp_clicked');
  return out;
 });
 expect(events).toEqual(['visit','film_started','reveal_completed']);
 expect(requests).toEqual([]);
});
