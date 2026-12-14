import {test,expect} from '@playwright/test';

const official = 'https://connect.millionsnest.com/api/core/support/contact';
const expected = {product:'lumevia',source:'website',topic:'sales',open:'1'};

test('conversion: hero and persistent header use the official contact resolver',async({page})=>{
  await page.goto('/');
  for(const selector of ['#whatsapp-direct','.header-quote','#whatsapp-contact']){
    const link=page.locator(selector);
    const url=new URL(await link.getAttribute('href'),page.url());
    expect(url.origin+url.pathname).toBe(official);
    for(const [k,v] of Object.entries(expected))expect(url.searchParams.get(k)).toBe(v);
    await expect(link).toBeVisible();
  }
  await expect(page.locator('#whatsapp-direct')).toHaveClass(/primary/);
  await expect(page.locator('#hero-experiment')).not.toHaveClass(/primary/);
  await expect(page.locator('#quote-form')).toHaveCount(0);
  const links=page.locator('a[data-contact-channel="whatsapp"][data-format]');
  expect(await links.count()).toBeGreaterThan(5);
  for(const a of await links.all()){
    const url=new URL(await a.getAttribute('href'));
    expect(url.origin).toBe('https://wa.me');
    expect(url.searchParams.get('text')).toContain('*Formato:*');
    expect(url.searchParams.get('text')).toMatch(/^Oi, Lumévia! Vim pelo site/);
  }

});

test('conversion: measurement choice is accessible, consent remains opt-in and CTA placement is tracked',async({page})=>{
  const requests=[];
  await page.route('https://connect.facebook.net/**',r=>{requests.push(r.request().url());return r.fulfill({contentType:'application/javascript',body:'/* test */'})});
  await page.goto('/');
  await expect(page.locator('#meta-inline-choice')).toBeVisible();
  expect(requests).toHaveLength(0);
  await page.locator('[data-meta-inline-accept]').click();
  await expect(page.locator('#meta-inline-choice')).toBeHidden();
  await expect.poll(()=>requests.length).toBe(1);
  await page.evaluate(()=>{const a=document.getElementById('whatsapp-direct');a.addEventListener('click',e=>e.preventDefault(),{once:true});a.click()});
  const queue=await page.evaluate(()=>window.fbq.queue.map(a=>Array.from(a)));
  expect(queue).toEqual(expect.arrayContaining([
    ['trackSingle','1145149864797117','Contact'],
    ['trackSingleCustom','1145149864797117','LumeviaContactPlacement',{channel:'whatsapp',placement:'hero'}]
  ]));
  expect(queue.some(a=>['Lead','Purchase'].includes(a[2]))).toBe(false);
  await page.reload();
  await expect(page.locator('#meta-inline-choice')).toBeHidden();
});

test('conversion: no-JavaScript quick contact works as a native link',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 await page.goto('/');
 await expect(page.locator('#whatsapp-direct')).toHaveAttribute('href',/^https:\/\/connect\.millionsnest\.com\//);
 const url=new URL(await page.locator('.offer-cinema a[data-format]').getAttribute('href'));
 expect(url.searchParams.get('text')).toContain('*Formato:* Filme de Convite');
 await expect(page.locator('#quote-form')).toHaveCount(0);
 await expect(page.locator('#meta-inline-choice')).toBeHidden();
 await context.close();
});

test('slow connection keeps the cover and commercial CTA available without autoplay',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{configurable:true,value:{effectiveType:'2g',saveData:false}}));
  await page.goto('/');
  await expect(page.locator('#teaser')).not.toHaveAttribute('src',/.+/);
  await expect(page.locator('#teaser-control')).toBeVisible();
  await expect(page.locator('.header-quote')).toHaveText('WhatsApp');
  await expect(page.locator('#whatsapp-direct')).toBeVisible();
  await expect(page.getByText('Preciso pagar para conversar?',{exact:true})).toBeVisible();
  await expect(page.locator('#quote-form')).toHaveCount(0);
});
