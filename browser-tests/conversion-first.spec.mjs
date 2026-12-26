import {test,expect} from '@playwright/test';

const official = 'https://connect.millionsnest.com/api/core/support/contact';
const expected = {product:'lumevia',source:'website',topic:'sales',open:'1'};

test('conversion: hero and persistent header use the official contact resolver',async({page})=>{
  await page.goto('/catalogo/');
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
  await page.goto('/catalogo/');
  await expect(page.locator('#meta-inline-choice')).toBeHidden();
  await page.evaluate(()=>window.scrollTo({top:window.scrollY+document.querySelector('.hero').getBoundingClientRect().bottom+120,behavior:'instant'}));
  await expect(page.locator('#meta-inline-choice')).toBeVisible();
  await expect(page.locator('#meta-inline-choice')).toHaveCSS('position','fixed');
  expect(requests).toHaveLength(0);
  await page.locator('[data-meta-inline-accept]').click();
  await expect(page.locator('#meta-inline-choice')).toBeHidden();
  await expect.poll(()=>requests.length).toBe(1);
  await page.evaluate(()=>{const a=document.getElementById('whatsapp-direct');a.addEventListener('click',e=>e.preventDefault(),{once:true});a.click()});
  const queue=await page.evaluate(()=>window.fbq.queue.map(a=>Array.from(a)));
  expect(queue).toEqual(expect.arrayContaining([
    ['trackSingle','1145149864797117','Contact',{product:'lumevia',content_category:'lumevia'}],
    ['trackSingleCustom','1145149864797117','LumeviaContactPlacement',{channel:'whatsapp',placement:'hero',product:'lumevia',content_category:'lumevia'}]
  ]));
  expect(queue.some(a=>['Lead','Purchase'].includes(a[2]))).toBe(false);
  await page.reload();
  await expect(page.locator('#meta-inline-choice')).toBeHidden();
});

test('conversion: no-JavaScript quick contact works as a native link',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 await page.goto('/catalogo/');
 await expect(page.locator('#whatsapp-direct')).toHaveAttribute('href',/^https:\/\/connect\.millionsnest\.com\//);
 const url=new URL(await page.locator('.offer-cinema a[data-format]').getAttribute('href'));
 expect(url.searchParams.get('text')).toContain('*Formato:* Filme de Convite');
 await expect(page.locator('#quote-form')).toHaveCount(0);
 await expect(page.locator('#meta-inline-choice')).toBeHidden();
 await context.close();
});

test('slow connection keeps the cover and commercial CTA available without autoplay',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{configurable:true,value:{effectiveType:'2g',saveData:false}}));
  await page.goto('/catalogo/');
  await expect(page.locator('#teaser')).not.toHaveAttribute('src',/.+/);
  await expect(page.locator('#teaser-control')).toBeVisible();
  await expect(page.locator('.header-quote')).toHaveText('WhatsApp');
  await expect(page.locator('#whatsapp-direct')).toBeVisible();
  await expect(page.getByText('Preciso pagar para conversar?',{exact:true})).toBeVisible();
  await expect(page.locator('#quote-form')).toHaveCount(0);
});

test('pending and unavailable catalog keep the commercial note aligned on all screen sizes',async({page})=>{
  await page.goto('/catalogo/');
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:850});
    await page.evaluate(()=>document.documentElement.dataset.catalogState='pending');
    const price=page.locator('[data-hero-price]');
    const note=page.locator('.hero-no-obligation');
    await expect(price).toHaveCSS('display','none');
    const dimensions=await page.evaluate(()=>{
      const p=document.querySelector('.hero-price-line').getBoundingClientRect();
      const n=document.querySelector('.hero-no-obligation').getBoundingClientRect();
      return {gap:Math.abs(p.left-n.left),width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth};
    });
    expect(dimensions.gap).toBeLessThan(2);
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width+1);
    await expect(note).toBeVisible();
  }
  await page.evaluate(async()=>{const m=await import('/vitrine-catalog.js?v=3');m.renderLiveCatalog(null)});
  await expect(page.locator('[data-hero-price]')).toBeHidden();
  await expect(page.locator('.hero-no-obligation')).toHaveText('Converse sem compromisso');
  await expect(page.locator('#whatsapp-direct')).toBeVisible();
});

test('privacy notice stays outside main, does not interrupt the hero, and can be rejected without tracking',async({page})=>{
  const requests=[];
  await page.route('https://connect.facebook.net/**',r=>{requests.push(r.request().url());return r.fulfill({contentType:'application/javascript',body:'/* stub */'})});
  await page.goto('/catalogo/');
  await expect(page.locator('main #meta-inline-choice')).toHaveCount(0);
  await expect(page.locator('#meta-inline-choice')).toBeHidden();
  await expect(page.locator('#whatsapp-direct')).toBeVisible();
  await page.evaluate(()=>window.scrollTo({top:window.scrollY+document.querySelector('.hero').getBoundingClientRect().bottom+120,behavior:'instant'}));
  const banner=page.locator('#meta-inline-choice');
  await expect(banner).toBeVisible();
  await expect(banner).toHaveCSS('position','fixed');
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await expect(banner).toBeHidden();
  await page.evaluate(()=>window.scrollTo({top:window.scrollY+document.querySelector('.hero').getBoundingClientRect().bottom+120,behavior:'instant'}));
  await expect(banner).toBeVisible();
  const box=await banner.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x+box.width).toBeLessThanOrEqual((await page.evaluate(()=>innerWidth))+1);
  await page.locator('[data-meta-inline-reject]').click();
  await expect(banner).toBeHidden();
  expect(requests).toHaveLength(0);
  expect(await page.evaluate(()=>localStorage.getItem('lumevia-meta-pixel-consent-v2'))).toBe('denied');
  await page.reload();
  await page.evaluate(()=>window.scrollTo({top:window.scrollY+document.querySelector('.hero').getBoundingClientRect().bottom+120,behavior:'instant'}));
  await expect(banner).toBeHidden();
});

test('inspiration offers a direct contextual WhatsApp link without a mandatory form',async({page})=>{
  await page.goto('/catalogo/');
  const section=page.locator('#temas');
  await expect(section).toBeVisible();
  await expect(section.getByText(/não modelos prontos/)).toBeVisible();
  const choices=section.locator('[data-theme]');
  await expect(choices).toHaveCount(4);
  for(const a of await choices.all()){
    const theme=await a.getAttribute('data-theme');
    const url=new URL(await a.getAttribute('href'));
    expect(url.origin).toBe('https://wa.me');
    expect(url.searchParams.get('text')).toBe('Oi, Lumévia! Vim pelo site e gostaria de pedir um orçamento.\n\n*Tema:* '+theme);
    await expect(a).toHaveAttribute('data-contact-placement','theme');
  }
  await expect(section.getByRole('link',{name:/Tenho outro tema/})).toHaveAttribute('href',/^https:\/\/connect\.millionsnest\.com\//);
  await expect(page.locator('#quote-form')).toHaveCount(0);
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:850});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)).toBe(true);
  }
});

test('consent copy is transparent, optional and presents equal visual choices',async({page})=>{
  const requests=[];
  await page.route('https://connect.facebook.net/**',r=>{requests.push(r.request().url());return r.fulfill({contentType:'application/javascript',body:'/* test */'})});
  await page.goto('/catalogo/');
  await page.evaluate(()=>window.scrollTo({top:window.scrollY+document.querySelector('.hero').getBoundingClientRect().bottom+120,behavior:'instant'}));
  const banner=page.locator('#meta-inline-choice');
  await expect(banner).toBeVisible();
  await expect(banner.getByText('Sua privacidade, sua escolha.')).toBeVisible();
  await expect(banner).toContainText('compartilhamos informações de navegação com a Meta');
  await expect(banner).toContainText('Sua escolha não interfere no acesso ao site.');
  await expect(banner.getByRole('link',{name:'Saiba mais sobre privacidade'})).toHaveAttribute('href','/privacidade/');
  const reject=banner.getByRole('button',{name:'Não permitir',exact:true});
  const accept=banner.getByRole('button',{name:'Permitir',exact:true});
  expect(await reject.evaluate(e=>getComputedStyle(e).backgroundColor)).toBe(await accept.evaluate(e=>getComputedStyle(e).backgroundColor));
  expect(requests).toHaveLength(0);
  await reject.click();
  await expect(banner).toBeHidden();
  expect(requests).toHaveLength(0);
  await expect(page.locator('#whatsapp-direct')).toBeVisible();
  await page.locator('#meta-pixel-preferences').click();
  await expect(page.locator('#meta-pixel-consent')).toContainText('Sua escolha não interfere no acesso ao site.');
});

test('combos after the portfolio and formats, clear previews and direct WhatsApp quote', async ({page})=>{
  await page.goto('/catalogo/');
  const card = page.locator('[data-pair="digital"]');
  await expect(card).toBeVisible();
  expect(await page.locator('#combos').evaluate(el=>el.getBoundingClientRect().top < document.querySelector('#trabalhos').getBoundingClientRect().top)).toBe(false);
  for(const button of ['.pair-save','.pair-play']){
    await card.locator(button).click();
    await expect(page.locator('#combo-demo')).toBeVisible();
    await expect(page.locator('#combo-demo .pair-dialog-contact')).toHaveAttribute('href', /wa\.me/);
    await page.locator('#combo-demo button').click();
  }
  const url=new URL(await card.locator('a').getAttribute('href'));
  expect(url.origin).toBe('https://wa.me');
  expect(url.searchParams.get('text')).toMatch(/Convite digital com botões[\s\S]+Save the date animado/i);
});

test('each public example has an adjacent, visible WhatsApp action', async ({page})=>{
 await page.goto('/catalogo/');
 for(const card of await page.locator('#trabalhos .showpiece').all()){
  const link=card.locator('a[data-contact-channel="whatsapp"]');
  await expect(link).toBeVisible();
  expect(new URL(await link.getAttribute('href')).origin).toBe('https://wa.me');
  expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
 }
 expect(await page.locator('#combos').evaluate(e=>e.offsetTop > document.querySelector('#formatos').offsetTop)).toBe(true);
});

test('interactive combo retains the additional item inside the film demo', async ({page})=>{
 await page.goto('/catalogo/');
 const card=page.locator('[data-pair="cinema-experience"]');
 await card.locator('.pair-play').click();
 const dialog=page.locator('#invite-premiere');
 await expect(dialog).toBeVisible();
 const contact=dialog.locator('.premiere-next a');
 await expect(contact).toBeVisible();
 expect(new URL(await contact.getAttribute('href')).searchParams.get('text')).toMatch(/Save the date animado/i);
 await dialog.getByRole('button',{name:'Fechar demonstração'}).click();
 await page.locator('#hero-experiment').click();
 expect(new URL(await contact.getAttribute('href')).searchParams.get('text')).toContain('O Sopro da Lia');
});
