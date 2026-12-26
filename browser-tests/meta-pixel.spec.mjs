import {test,expect} from '@playwright/test';

test('Meta Pixel: disabled without ID; rejects first, loads only after opt-in; preferences revoke',async({page})=>{
  const requests=[];
  page.on('request',r=>{if(r.url().startsWith('https://connect.facebook.net/'))requests.push(r.url())});
  await page.route('https://connect.facebook.net/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:'/* test: no external Meta requests */'}));
  await page.route('**/',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/data-meta-pixel-id="\d+"/,'data-meta-pixel-id=""')});});
  await page.goto('/catalogo/');
  await expect(page.locator('#meta-pixel-consent')).toBeHidden();
  await expect(page.locator('#meta-pixel-preferences')).toBeHidden();
  expect(requests).toHaveLength(0);
  await page.evaluate(async()=>{const {mountMetaPixel}=await import('/meta-pixel.js?v=11');mountMetaPixel({pixelId:'123456789012345'});});
  await expect(page.locator('#meta-pixel-consent')).toBeHidden();
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect(page.locator('#meta-inline-choice')).toBeHidden();
  await page.locator('#meta-pixel-preferences').click();
  await expect(page.locator('#meta-pixel-consent')).toBeVisible();
  expect(await page.evaluate(()=>typeof window.fbq)).toBe('undefined');
  await page.locator('[data-meta-reject]').click();
  await expect(page.locator('#meta-pixel-consent')).toBeHidden();
  expect(requests).toHaveLength(0);
  expect(await page.evaluate(()=>localStorage.getItem('lumevia-meta-pixel-consent-v2'))).toBe('denied');
  await page.locator('#meta-pixel-preferences').click();
  await page.locator('[data-meta-accept]').click();
  await expect.poll(()=>requests.length).toBe(1);
  const q=()=>page.evaluate(()=>window.fbq.queue.map(args=>Array.from(args)));
  expect(await q()).toEqual(expect.arrayContaining([
    ['consent','grant'],
    ['init','123456789012345'],
    ['trackSingle','123456789012345','PageView',{product:'lumevia',content_category:'lumevia'}]
  ]));
  await page.evaluate(()=>{
    const link=document.getElementById('whatsapp-contact');
    link.addEventListener('click',e=>e.preventDefault(),{once:true});
    link.click();
  });
  expect(await q()).toEqual(expect.arrayContaining([['trackSingle','123456789012345','Contact',{product:'lumevia',content_category:'lumevia'}]]));
  await page.locator('#meta-pixel-preferences').click();
  await page.locator('[data-meta-reject]').click();
  expect(await q()).toEqual(expect.arrayContaining([['consent','revoke']]));
  expect(await page.evaluate(()=>localStorage.getItem('lumevia-meta-pixel-consent-v2'))).toBe('denied');
  await page.evaluate(()=>document.getElementById('whatsapp-contact').addEventListener('click',e=>e.preventDefault(),{once:true}));
  const before=(await q()).length;
  await page.locator('#whatsapp-contact').click();
  expect((await q()).length).toBe(before);
});

test('privacy page explains third-party measurement without loading Meta',async({page})=>{
  const thirdParty=[];
  page.on('request',r=>{if(r.url().includes('facebook.net'))thirdParty.push(r.url())});
  await page.goto('/privacidade/');
  await expect(page.getByRole('heading',{name:'Privacidade e medição'})).toBeVisible();
  expect(thirdParty).toEqual([]);
});

 test('configured production pixel loads only with consent and uses the official ID',async({page})=>{
 const requests=[];
 await page.route('https://connect.facebook.net/**',r=>{requests.push(r.request().url());return r.fulfill({status:200,contentType:'application/javascript',body:'/* stub */'})});
 await page.goto('/catalogo/');
 await expect(page.locator('body')).toHaveAttribute('data-meta-pixel-id','1145149864797117');
 await expect(page.locator('#meta-pixel-consent')).toBeHidden();
  await page.locator('#meta-pixel-preferences').click();
  await expect(page.locator('#meta-pixel-consent')).toBeVisible();
 expect(requests).toHaveLength(0);
 await page.locator('[data-meta-accept]').click();
 await expect.poll(()=>requests.length).toBe(1);
 expect(await page.evaluate(()=>window.fbq.queue.map(a=>Array.from(a)))).toEqual(expect.arrayContaining([['init','1145149864797117'],['trackSingle','1145149864797117','PageView',{product:'lumevia',content_category:'lumevia'}]]));
 });

 test('commercial funnel measures prices, catalogue and direct product contact without form data', async({page})=>{
 await page.route('https://connect.facebook.net/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:'/* stub */'}));
 await page.goto('/catalogo/');
 await page.locator('#meta-pixel-preferences').click();
 await page.locator('[data-meta-accept]').click();
 const events=()=>page.evaluate(()=>window.fbq.queue.map(a=>Array.from(a)));
 await page.locator('.hero-prices').click();
 await expect.poll(async()=> (await events()).some(a=>a[2]==='LumeviaPricingViewed')).toBe(true);
 await page.locator('.catalog-shortcut').click();
 await expect(page.locator('#catalogo-completo')).toHaveAttribute('open','');
 await expect.poll(async()=> (await events()).some(a=>a[2]==='LumeviaCatalogOpened')).toBe(true);
 await page.locator('[data-catalog-product="digital"] a').evaluate(a=>a.addEventListener('click',e=>e.preventDefault(),{once:true}));
 await page.locator('[data-catalog-product="digital"] a').click();
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})));
 const queue=await events();
 expect(queue).toEqual(expect.arrayContaining([
 ['trackSingleCustom','1145149864797117','LumeviaPricingClicked',{product:'lumevia',content_category:'lumevia'}],
 ['trackSingleCustom','1145149864797117','LumeviaFormatSelected',{format:'digital',source:'catalog',product:'lumevia',content_category:'lumevia'}],
 ['trackSingle','1145149864797117','Contact',{product:'lumevia',content_category:'lumevia'}],
 ['trackSingleCustom','1145149864797117','LumeviaContactChannel',{channel:'whatsapp',product:'lumevia',content_category:'lumevia'}]
 ]));
 expect(queue.some(a=>['Lead','Purchase','LumeviaQuoteAbandoned'].includes(a[2]))).toBe(false);
 expect(JSON.stringify(queue)).not.toContain('wa.me');
 await expect(page.locator('#quote-form')).toHaveCount(0);
 });

test('pricing exit is distinguished from contact; no events before consent',async({page})=>{
 await page.route('https://connect.facebook.net/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:'/* stub */'}));
 await page.goto('/catalogo/#formatos');
 await expect(page.locator('#meta-pixel-consent')).toBeHidden();
  await page.locator('#meta-pixel-preferences').click();
  await expect(page.locator('#meta-pixel-consent')).toBeVisible();
 expect(await page.evaluate(()=>typeof window.fbq)).toBe('undefined');
 await page.locator('[data-meta-accept]').click();
 // Consent now lives in the footer; start a fresh visit so scrolling to it does not
 // classify an actual quote-section impression as a pricing-only exit.
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/catalogo/?measurement-test=pricing');
 await expect(page.locator('#meta-pixel-consent')).toBeHidden();
 await page.locator('.hero-prices').click();
 const q=()=>page.evaluate(()=>window.fbq.queue.map(a=>Array.from(a)));
 await expect.poll(async()=>(await q()).some(a=>a[2]==='LumeviaPricingViewed')).toBe(true);
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})));
 expect((await q()).some(a=>a[2]==='LumeviaPricingAbandoned')).toBe(true);
 await page.reload();
 await page.evaluate(()=>{
 const link=document.getElementById('whatsapp-direct');
 link.addEventListener('click',e=>e.preventDefault(),{once:true});
 link.click();
 window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}));
 });
 expect((await q()).some(a=>a[2]==='Contact')).toBe(true);
 expect((await q()).some(a=>/Abandoned$/.test(a[2]||''))).toBe(false);
});

 test('public storefront keeps both consent controls out of the sales flow on first visit',async({page})=>{
  await page.goto('/catalogo/');
  for(const id of ['marketing-consent','meta-pixel-consent']){
   await expect(page.locator('#'+id)).toBeHidden();
   await expect(page.locator('main #'+id)).toHaveCount(0);
   await expect(page.locator('footer #'+id)).toHaveCount(1);
  }
  await expect(page.locator('#meta-pixel-preferences')).toBeVisible();
  expect(await page.evaluate(()=>typeof window.fbq)).toBe('undefined');
  await page.locator('#meta-pixel-preferences').click();
  await expect(page.locator('#meta-pixel-consent')).toBeVisible();
  await expect(page.locator('#meta-pixel-preferences')).toHaveAttribute('aria-expanded','true');
  await page.locator('[data-meta-reject]').click();
  await expect(page.locator('#meta-pixel-consent')).toBeHidden();
  await expect(page.locator('#meta-pixel-preferences')).toHaveAttribute('aria-expanded','false');
  await page.reload();
  await expect(page.locator('#meta-pixel-consent')).toBeHidden();
  expect(await page.evaluate(()=>typeof window.fbq)).toBe('undefined');
 });

test('detailed video, theme and scroll events distinguish examples, seek and completion',async({page})=>{
 await page.route('https://connect.facebook.net/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:'/* stub */'}));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>localStorage.setItem('lumevia-meta-pixel-consent-v2','granted'));
 await page.goto('/catalogo/');
 await expect.poll(()=>page.evaluate(()=>typeof window.fbq)).toBe('function');
 await page.evaluate(()=>{
  const v=document.querySelector('#combo-demo video');
  let intervals=[];
  Object.defineProperty(v,'duration',{get:()=>100});
  Object.defineProperty(v,'played',{get:()=>({length:intervals.length,start:i=>intervals[i][0],end:i=>intervals[i][1]})});
  v.dispatchEvent(new Event('playing'));
  intervals=[[0,26]];v.dispatchEvent(new Event('timeupdate'));
  intervals=[[0,26],[95,100]];v.dispatchEvent(new Event('ended'));
  const theme=document.querySelector('[data-theme="Safári"]');
  theme.addEventListener('click',e=>e.preventDefault(),{once:true});theme.click();
  document.dispatchEvent(new CustomEvent('lumevia-reveal-complete',{detail:{example:'sopro-na-vitrine'}}));
 });
 const events=()=>page.evaluate(()=>window.fbq.queue.map(a=>Array.from(a)));
 let q=await events();
 expect(q).toEqual(expect.arrayContaining([
  ['trackSingleCustom','1145149864797117','LumeviaFilmStarted',{film:'trenzinho-lia',placement:'combo',product:'lumevia',content_category:'lumevia'}],
  ['trackSingleCustom','1145149864797117','LumeviaFilmProgress',{film:'trenzinho-lia',placement:'combo',percent:25,product:'lumevia',content_category:'lumevia'}],
  ['trackSingleCustom','1145149864797117','LumeviaThemeSelected',{theme:'safari',product:'lumevia',content_category:'lumevia'}],
  ['trackSingleCustom','1145149864797117','LumeviaRevealCompleted',{example:'sopro-na-vitrine',product:'lumevia',content_category:'lumevia'}]
 ]));
 expect(q.some(a=>a[2]==='LumeviaFilmCompleted')).toBe(false);
 await page.evaluate(()=>{
  const v=document.querySelector('#teaser');
  Object.defineProperty(v,'duration',{get:()=>100});
  Object.defineProperty(v,'played',{get:()=>({length:1,start:()=>0,end:()=>100})});
  v.dispatchEvent(new Event('playing'));v.dispatchEvent(new Event('timeupdate'));v.dispatchEvent(new Event('ended'));
  window.scrollTo(0,document.documentElement.scrollHeight);
 });
 await expect.poll(async()=> (await events()).some(a=>a[2]==='LumeviaScrollDepth')).toBe(true);
 q=await events();
 expect(q).toEqual(expect.arrayContaining([['trackSingleCustom','1145149864797117','LumeviaFilmCompleted',{film:'sopro-lia',placement:'hero',percent:100,product:'lumevia',content_category:'lumevia'}]]));
 expect(q.some(a=>['Purchase','Lead'].includes(a[2]))).toBe(false);
});
