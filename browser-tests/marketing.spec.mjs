import { test, expect } from '@playwright/test';

test('Trem na abertura, casamento antes do Sopro e orçamento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'A festa começa antes da festa.' })).toBeVisible();
  await expect(page.locator('#teaser')).not.toHaveAttribute('src', /.+/);
  await expect(page.locator('#teaser')).toHaveAttribute('data-src', /abertura-lia\.mp4$/);
  await expect(page.locator('#filme-trem')).toHaveCount(0);
  const examples = page.locator('#trabalhos .showpiece');
  await expect(examples).toHaveCount(4);
  await expect(examples.nth(0)).toHaveAttribute('id', 'filme-casal');
  await expect(examples.nth(1)).toHaveAttribute('id', 'sopro-na-vitrine');
  await expect(examples.nth(2)).toHaveAttribute('id', 'constelacoes-na-vitrine');
  await expect(examples.nth(3)).toHaveAttribute('id', 'passagem-secreta');
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);

  await page.getByRole('link', { name: 'Quero o filme', exact: true }).click();
  await expect(page.getByLabel('Formato')).toHaveValue('filme');
  await page.getByRole('link', { name: 'Quero filme + interativo', exact: true }).click();
  await expect(page.getByLabel('Formato')).toHaveValue('interativo');
  await page.getByLabel('Ocasião').selectOption('infantil');
  await page.getByLabel('Tema', { exact: true }).fill('Trenzinho & Estrelas');
  const name = page.getByLabel('Nome', { exact: true });
  await expect(name).toHaveAttribute('placeholder', 'Seu Nome');
  const date = page.getByLabel('Data do evento (opcional)', { exact: true });
  await expect(date).toHaveAttribute('type', 'date');
  await name.fill('Ana Luísa');
  await date.fill('2027-05-09');
  const whatsapp = page.getByRole('link', { name: 'Continuar no WhatsApp' });
  const draft = new URL(await whatsapp.getAttribute('href'));
  expect(draft.origin).toBe('https://wa.me');
  expect(draft.pathname).toBe('/554399907071');
  const message = draft.searchParams.get('text');
  expect(message).toBe([
    'Oi, Lumévia! Vim pelo site e gostaria de pedir um orçamento.',
    '',
    '*Nome:* Ana Luísa',
    '*Formato:* Filme + Convite Interativo',
    '*Ocasião:* Aniversário infantil',
    '*Tema:* Trenzinho & Estrelas',
    '*Data do evento:* 09/05/2027'
  ].join('\n'));
  await name.clear();
  await date.clear();
  expect(new URL(await whatsapp.getAttribute('href')).searchParams.get('text')).toBe(
    message.replace('*Nome:* Ana Luísa\n', '').replace('\n*Data do evento:* 09/05/2027', '')
  );
  await expect(page.getByRole('link', { name: 'Conversar no Instagram' })).toHaveAttribute('href', 'https://ig.me/m/lumeviastudio');
});

test('layout sem rolagem horizontal, duas ofertas e FAQ', async ({ page }) => {
  await page.goto('/');
  const sizes = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.width + 1);
  await expect(page.locator('.offers article')).toHaveCount(2);
  await expect(page.locator('[data-pricing="cinema"]')).toContainText('R$ 119,90');
  await expect(page.locator('[data-pricing="cinema-experience"]')).toContainText('R$ 179,90');
  const gallery = page.getByRole('region', { name: 'A história continua com um gesto.' });
  const screens = gallery.locator('.constellation-screen');
  await expect(screens).toHaveCount(2);
  for (const screen of await screens.all()) {
    const bounds = await screen.boundingBox();
    expect(bounds.width).toBeGreaterThanOrEqual(150);
    expect(bounds.height).toBeGreaterThan(bounds.width);
  }
  await page.getByText('Precisa instalar algo?', { exact: true }).click();
  await expect(page.locator('.faq details[open]')).toHaveCount(1);
});

test('a demonstração começa na capa e leva o convite revelado ao orçamento', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('link', { name: 'Experimentar um convite', exact: true });
  const premiere = page.getByRole('dialog', { name: 'O Sopro da Lia' });

  await trigger.click();
  await expect(premiere).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  const film = premiere.locator('video');
  await expect(film).toHaveAttribute('src', /sopro-lia-abertura\.mp4\?v=1$/);
  const quote = premiere.getByRole('link', { name: 'Quero um convite assim', exact: true });
  await expect(quote).toBeHidden();
  await premiere.getByRole('button', { name: 'Fechar demonstração' }).click();
  await expect(premiere).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(premiere.getByText('Passe o dedo para revelar')).toBeVisible({ timeout: 18000 });
  await expect(film).toHaveJSProperty('ended', true);
  await premiere.getByRole('button', { name: 'Revelar sem gesto' }).click();
  await expect(premiere.getByRole('heading', { name: 'Lia faz 2' })).toBeVisible();
  await expect(quote).toBeVisible();

  await quote.click();
  await expect(premiere).toBeHidden();
  await expect(page).toHaveURL(/#orcamento$/);
  await expect(page.locator('#quote-title')).toBeFocused();
  await expect(page.getByLabel('Formato')).toHaveValue('interativo');
  await expect(page.getByLabel('Ocasião')).toHaveValue('infantil');
});

test('players na página, convite da Lia e constelação aprovada com três painéis', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/#sopro-na-vitrine');
  const sopro = page.locator('#sopro-na-vitrine');
  await expect(sopro.getByRole('button', { name: 'Assistir ao filme' })).toBeVisible();
  await expect(sopro.locator('#actions')).toBeHidden();
  await sopro.getByRole('button', { name: 'Assistir ao filme' }).click();
  const candle = sopro.locator('video');
  await expect(candle).toHaveAttribute('src', /sopro-lia-abertura\.mp4\?v=1$/);
  await expect(candle).toHaveAttribute('playsinline', '');
  const revealSopro = sopro.getByRole('button', { name: 'Revelar sem gesto' });
  await expect(revealSopro).toBeHidden();
  await expect(sopro.getByRole('button', { name: 'Pausar filme' })).toBeVisible();
  await sopro.getByRole('button', { name: 'Pausar filme' }).click();
  await expect(candle).toHaveJSProperty('paused', true);
  await sopro.getByRole('button', { name: 'Continuar filme' }).click();
  await expect(sopro.locator('#smoke')).toBeVisible({ timeout: 15000 });
  await expect(candle).toHaveJSProperty('ended', true);
  await expect(sopro.getByText('Passe o dedo para revelar', { exact: true })).toBeVisible();
  await expect(sopro.locator('#actions')).toBeVisible();
  await revealSopro.click();
  await expect(sopro.getByRole('heading', { name: 'Lia faz 2' })).toBeVisible();

  await page.getByRole('button', { name: 'Assistir ao filme do casal' }).click();
  await expect(page.locator('#filme-casal source')).toHaveAttribute('src', /helena-e-tomas\.mp4$/);
  await expect.poll(() => page.locator('#filme-casal video').evaluate(video => video.currentTime)).toBeGreaterThan(0.1);
  await page.getByRole('link', { name: 'Quero um filme de casamento' }).click();
  await expect(page.getByRole('combobox', { name: 'Ocasião', exact: true })).toHaveValue('casamento');
  await expect(page.getByLabel('Formato')).toHaveValue('filme');
  const weddingDraft = new URL(await page.locator('#whatsapp-contact').getAttribute('href'));
  expect(weddingDraft.searchParams.get('text')).toContain('*Ocasião:* Casamento');

  const clara = page.locator('#constelacoes-na-vitrine clara-convite');
  await clara.getByRole('button', { name: 'Reproduzir abertura' }).click();
  const next = clara.locator('#next-star');
  await expect(next).toBeHidden();
  await expect(clara.getByRole('button', { name: 'Pausar filme' })).toBeVisible({ timeout: 12000 });
  await expect(next).toBeVisible({ timeout: 15000 });
  for (const label of ['Acender a esfera', 'Acender primeira estrela', 'Acender segunda estrela']) {
    await clara.getByRole('button', { name: label, exact: true }).click();
  }
  await expect(clara.getByRole('heading', { name: 'Clara', exact: true })).toBeHidden();
  await clara.getByRole('button', { name: 'Acender terceira estrela', exact: true }).click();
  await expect(clara.getByRole('heading', { name: 'Clara', exact: true })).toBeVisible();
  for (const label of ['Acender quarta estrela', 'Revelar o convite']) {
    await clara.getByRole('button', { name: label, exact: true }).click();
  }
  for (const [button, title] of [['Evento', 'O evento'], ['Mapa', 'Como chegar'], ['O que levar', 'O que levar']]) {
    await clara.getByRole('button', { name: button, exact: true }).click();
    const panel = clara.getByRole('dialog', { name: title, exact: true });
    await expect(panel).toBeVisible();
    await panel.getByRole('button', { name: 'Fechar', exact: true }).click();
  }
  await page.getByRole('link', { name: 'Quero um convite de 15 anos' }).click();
  await expect(page.getByRole('combobox', { name: 'Ocasião', exact: true })).toHaveValue('quinze-anos');
  await expect(page.getByLabel('Formato')).toHaveValue('interativo');
});

test('uma abertura que falha mantém a capa e oferece nova tentativa', async ({ page }) => {
  await page.route('**/*-abertura.mp4?v=1', route => route.abort());
  await page.goto('/');

  const lia = page.locator('#sopro-na-vitrine');
  await lia.getByRole('button', { name: 'Assistir ao filme' }).click();
  await expect(lia.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  await expect(lia.locator('#opening-poster')).toBeVisible();
  await expect(lia.getByRole('button', { name: 'Revelar sem gesto' })).toBeHidden();

  const clara = page.locator('clara-convite');
  await clara.getByRole('button', { name: 'Reproduzir abertura' }).click();
  await expect(clara.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  await expect(clara.locator('#opening-poster')).toBeVisible();
  await expect(clara.locator('#next-star')).toBeHidden();
});

test('A Passagem Secreta revela o convite do Miguel após o filme', async ({ page }) => {
  await page.goto('/#passagem-secreta');
  const demo = page.locator('#passagem-secreta miguel-convite');
  const film = demo.locator('video');
  await expect(page.locator('#teaser')).not.toHaveAttribute('src', /.+/);
  const menu = demo.getByRole('navigation', {name:'Informações e ações da festa'});
  await expect(menu).toBeHidden();
  await expect(film).toBeVisible();
  await expect(film).toHaveAttribute('playsinline', '');
  await expect(demo.getByText('Passe o dedo para revelar')).toBeHidden();
  await demo.getByRole('button', { name: 'Assistir ao filme do Miguel' }).click();
  await expect(demo.locator('.stage')).toHaveClass(/show-video/);
  await film.evaluate(video => { video.currentTime = video.duration - 0.5; });
  await expect(demo.getByText('Passe o dedo para revelar')).toBeVisible();
  await expect(film).toBeHidden();
  await demo.locator('canvas.cover').click({position:{x:40,y:45}});
  await expect(demo.getByText('Continue passando o dedo')).toBeVisible();
  await expect.poll(async () => Number(await demo.locator('progress').getAttribute('value'))).toBeGreaterThan(0);
  await expect(menu).toBeHidden();
  await demo.getByRole('button', { name: 'Revelar sem gesto' }).click();
  await expect(demo.getByRole('heading', { name: 'Miguel', exact: true })).toBeVisible();
  await expect(demo.getByText('Salão dos Encantos')).toBeVisible();
  await expect(menu).toBeVisible();
  const sheet = demo.getByRole('dialog');
  const event = menu.getByRole('button', {name:'Evento',exact:true});
  await event.click();
  await expect(sheet.getByRole('heading', {name:'O aniversário'})).toBeVisible();
  await sheet.getByRole('button', {name:'Fechar'}).click();
  await expect(event).toBeFocused();

  await menu.getByRole('button', {name:'Local',exact:true}).click();
  await expect(sheet.getByRole('link', {name:'Abrir mapa de exemplo'})).toHaveAttribute('href', /google\.com\/maps/);
  await sheet.getByRole('button', {name:'Fechar'}).click();

  await menu.getByRole('button', {name:'Presentes',exact:true}).click();
  await expect(sheet.getByText('Sua presença já é um presente.')).toBeVisible();
  await sheet.getByRole('button', {name:'Fechar'}).click();

  const presence = menu.getByRole('button', {name:'Presença',exact:true});
  await presence.click();
  await sheet.getByRole('button', {name:'Vou à festa'}).click();
  await expect(sheet.getByRole('status')).toHaveText('Presença confirmada nesta demonstração.');
  await sheet.getByRole('button', {name:'Fechar'}).click();
  await presence.click();
  await expect(sheet.getByRole('button', {name:'Vou à festa'})).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByRole('button', {name:'Não poderei ir'}).click();
  await expect(sheet.getByRole('status')).toHaveText('Ausência registrada nesta demonstração.');
  await sheet.getByRole('button', {name:'Fechar'}).click();
  await demo.getByRole('button', {name:'Ver novamente'}).click();
  await expect(menu).toBeHidden();

});

test('Miguel tenta outra forma de carregar automaticamente após falha do player', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.getAttribute('src')?.endsWith('/passagem-secreta-miguel-v2.mp4')) {
        return Promise.reject(new DOMException('Falha de reprodução direta', 'NotSupportedError'));
      }
      if (this.src.includes('/passagem-secreta-miguel-v2.mp4?replay=1') && !this.muted && !this.currentTime) {
        return Promise.reject(new DOMException('O toque anterior expirou', 'NotAllowedError'));
      }
      return play.call(this);
    };
  });
  await page.goto('/#passagem-secreta');
  const demo = page.locator('miguel-convite');
  const film = demo.locator('video');
  const watch = demo.getByRole('button', { name: 'Assistir ao filme do Miguel' });
  if (isMobile) await watch.tap();
  else await watch.click();
  await expect(film).toHaveAttribute('src', /passagem-secreta-miguel-v2\.mp4\?replay=1$/);
  await expect(demo.locator('.stage')).toHaveClass(/show-video/);
  await expect.poll(() => film.evaluate(video => video.currentTime)).toBeGreaterThan(0);
  await expect(demo.getByRole('button', { name: 'Tentar de novo' })).toBeHidden();
  await demo.getByRole('button', { name: 'Ativar som' }).click();
  await expect.poll(() => film.evaluate(video => video.muted)).toBe(false);
});

test('Miguel mantém a capa se as duas tentativas falharem e permite tentar novamente', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.getAttribute('src')?.includes('/passagem-secreta-miguel-v2.mp4') &&
          !window.sessionStorage.getItem('liberar-filme')) {
        return Promise.reject(new DOMException('Falha de reprodução direta', 'NotSupportedError'));
      }
      return play.call(this);
    };
  });
  await page.goto('/#passagem-secreta');

  const demo = page.locator('miguel-convite');
  const film = demo.locator('video');
  await demo.getByRole('button', {name:'Assistir ao filme do Miguel'}).click();
  const retry = demo.getByRole('button', {name:'Tentar de novo'});
  await expect(retry).toBeVisible();
  await expect(film).toHaveCSS('opacity', '0');
  await expect(film).toHaveAttribute('aria-hidden', 'true');
  await expect(demo.locator('.stage')).toHaveCSS('background-image', /abertura\.jpg/);
  await expect(demo.getByText('Passe o dedo para revelar')).toBeHidden();

  await page.evaluate(() => window.sessionStorage.setItem('liberar-filme', '1'));
  await retry.click();
  await expect(demo.locator('.stage')).toHaveClass(/show-video/);
});

test('vitrine editorial: CTA visível, tipografia e portfólio sem overflow em 320–1440px', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 360, 390, 430, 767, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await expect(page.locator('.header-quote')).toBeVisible();
    await expect(page.locator('#hero-quote')).toBeVisible();
    await expect(page.locator('#hero-title')).toHaveCSS('font-family', /Fraunces/);
    await expect(page.locator('#trabalhos .showpiece')).toHaveCount(4);
    await expect(page.locator('#trabalhos .collection .showpiece')).toHaveCount(4);
    const dimensions = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      cta: document.querySelector('#hero-quote').getBoundingClientRect().bottom
    }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
    expect(dimensions.cta).toBeLessThan(850);
    await expect(page.locator('.offers article')).toHaveCount(2);
  }
});

test('capa cinematográfica: filme à frente com ações legíveis e acessíveis', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 360, 390, 430, 767, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const title = page.locator('#hero-title');
    const stage = page.locator('.hero-stage .hero-media');
    const cta = page.locator('#hero-quote');
    await expect(title).toBeVisible();
    await expect(title).toHaveCSS('font-family', /Fraunces/);
    await expect(title.locator('em')).toHaveCSS('font-style', 'italic');
    await expect(page.locator('body')).toHaveCSS('font-family', /Manrope/);
    await expect(stage).toBeVisible();
    await expect(stage.locator('img')).toHaveCSS('object-fit', width < 768 ? 'contain' : 'cover');
    const geometry = await page.evaluate(() => {
      const bounds = (selector) => document.querySelector(selector).getBoundingClientRect();
      const media = bounds('.hero-stage .hero-media');
      const caption = bounds('.hero-credit');
      return {
        titleTop: bounds('#hero-title').top,
        titleBottom: bounds('#hero-title').bottom,
        captionTop: caption.top,
        mediaBottom: media.bottom,
        captionLeft: caption.left,
        captionBottom: caption.bottom,
        mediaWidth: media.width,
        galleryLeft: bounds('.works .section-head').left,
        headerLeft: bounds('.header-inner').left,
        ctaTop: bounds('#hero-quote').top,
        ctaBottom: bounds('#hero-quote').bottom,
        mediaTop: media.top,
        mediaRatio: media.width / media.height,
        viewport: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth
      };
    });
    expect(geometry.titleTop).toBeLessThan(geometry.ctaTop);
    expect(geometry.titleBottom).toBeLessThan(geometry.ctaTop);
    if (width < 768) {
      expect(geometry.mediaRatio).toBeCloseTo(16 / 9, 1);
      expect(geometry.captionBottom).toBeLessThan(geometry.titleTop);
    } else {
      expect(geometry.ctaBottom).toBeLessThan(geometry.mediaBottom);
    }
    expect(geometry.ctaBottom).toBeLessThan(850);
    expect(geometry.mediaWidth).toBeCloseTo(geometry.viewport, 0);
    expect(geometry.captionTop).toBeCloseTo(geometry.mediaBottom - 14, 0);
    expect(geometry.captionLeft).toBeCloseTo(geometry.galleryLeft, 0);
    expect(geometry.captionLeft).toBeCloseTo(geometry.headerLeft, 0);
    expect(geometry.scroll).toBeLessThanOrEqual(geometry.viewport + 1);
    await expect(page.locator('#trabalhos .collection .showpiece')).toHaveCount(4);
  }
});

test('Trenzinho termina com quadro livre, legenda estável e controle de replay', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('.hero-stage');
  const film = stage.locator('video');
  const credit = stage.locator('figcaption');
  await expect(credit).toContainText('Demonstração · Aniversário infantil');
  await expect(film).toHaveAttribute('playsinline', '');
  const pause = credit.getByRole('button', { name: 'Pausar prévia' });
  // A prévia pode aguardar toque em navegadores que bloqueiam autoplay.
  if (!await film.evaluate(video => !video.paused)) {
    const play = credit.getByRole('button', { name: 'Reproduzir prévia' });
    await Promise.race([pause.waitFor(), play.waitFor()]);
    if (await play.isVisible()) await play.click();
  }
  await expect(pause).toBeVisible();
  await expect.poll(() => film.evaluate(video => video.currentTime)).toBeGreaterThan(0.1);
  const first = await credit.boundingBox();
  await expect(film).toHaveJSProperty('ended', true, { timeout: 15000 });
  const replay = credit.getByRole('button', { name: 'Rever prévia' });
  await expect(replay).toBeVisible();
  expect(await credit.boundingBox()).toEqual(first);
  await expect(stage.locator('.hero-media').locator('img, video')).toHaveCount(2);
  await replay.click();
  await expect(pause).toBeVisible();
  await expect(film).toHaveJSProperty('ended', false);
});


test('identidade oficial: símbolo e lettering originais, sem sobreposição', async ({ page }) => {
  for (const width of [320, 360, 390, 430, 767, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await expect(page.locator('.brand .brand-wordmark')).toHaveCount(2);
    await expect(page.locator('.brand .brand-symbol')).toHaveCount(2);
    await expect(page.locator('.brand span')).toHaveCount(0);
    for (const brand of await page.locator('.brand').all()) {
      await expect(brand).toBeVisible();
      await expect(brand.locator('.brand-wordmark')).toHaveAttribute('src', './assets/brand-lettering-oficial.webp');
      await expect(brand.locator('.brand-symbol')).toHaveAttribute('src', './assets/brand-symbol-oficial.webp');
      await expect.poll(() => brand.locator('img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
      const geometry = await brand.evaluate(el => {
        const symbol = el.querySelector('.brand-symbol').getBoundingClientRect();
        const word = el.querySelector('.brand-wordmark').getBoundingClientRect();
        return { gap: word.left - symbol.right, width: word.width, ratio: word.width / word.height };
      });
      expect(geometry.gap).toBeGreaterThanOrEqual(0);
      expect(geometry.width).toBeGreaterThan(55);
      expect(geometry.ratio).toBeCloseTo(556 / 162, 1);
    }
    const header = await page.evaluate(() => {
      const word = document.querySelector('.header .brand-wordmark').getBoundingClientRect();
      const next = document.querySelector(innerWidth < 768 ? '.header-quote' : '.nav').getBoundingClientRect();
      return { end: word.right, next: next.left, scroll: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth };
    });
    expect(header.end).toBeLessThanOrEqual(header.next);
    expect(header.scroll).toBeLessThanOrEqual(header.viewport + 1);
  }
  const pixels = await page.locator('.header .brand-wordmark').evaluate(img => {
    const canvas = document.createElement('canvas');
    canvas.width = 556; canvas.height = 162;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, 556, 162);
    const { data } = ctx.getImageData(0, 0, 556, 162);
    let clear = 0, white = 0, gold = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 10) clear++;
      if (data[i + 3] > 180 && Math.min(data[i], data[i+1], data[i+2]) > 210) white++;
      if (data[i + 3] > 80 && data[i] > 170 && data[i+1] > 90 && data[i+2] < 160) gold++;
    }
    return { clear, white, gold };
  });
  expect(pixels.clear).toBeGreaterThan(30000);
  expect(pixels.white).toBeGreaterThan(3500);
  expect(pixels.gold).toBeGreaterThan(100);
});

test('catálogo completo expande na página e seleciona formato no orçamento',async({page})=>{await page.goto('/#formatos');const box=page.locator('#catalogo-completo');await expect(box.locator('.catalog-body')).toBeHidden();await box.locator(':scope > summary').click();await expect(box.locator('.catalog-row')).toHaveCount(6);await expect(box.locator('[data-catalog-product="digital"]')).toContainText('R$ 39,90');await expect(box.locator('[data-catalog-product="signature-experience"]')).toContainText('R$ 349,90');await box.getByText('Serviços adicionais',{exact:true}).click();await expect(box.locator('[data-catalog-extra="0"]')).toBeVisible();const sizes=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));expect(sizes.scroll).toBeLessThanOrEqual(sizes.width+1);await box.locator('[data-catalog-product="magic"] a').click();await expect(page.getByLabel('Formato')).toHaveValue('magic');const draft=new URL(await page.locator('#whatsapp-contact').getAttribute('href'));expect(draft.searchParams.get('text')).toContain('*Formato:* Revelação interativa sem filme');await box.locator(':scope > summary').click();await expect(box.locator('.catalog-body')).toBeHidden();});

test('ofertas editoriais usam imagens autorais e uma ação principal clara',async({page})=>{await page.goto('/#formatos');await expect(page.locator('.offer-cinema .offer-art img')).toHaveAttribute('src','/assets/vitrine/final-trem-lia.webp');await expect(page.locator('.offer-experience .offer-art img')).toHaveAttribute('src','/assets/vitrine/noite-das-constelacoes.webp');await expect(page.locator('.offer-experience .button.primary')).toBeVisible();await expect(page.locator('.offer-difference')).toContainText('R$ 60,00');await expect(page.locator('.offer-assurance>div')).toHaveCount(3);await page.locator('.offer-experience .button').click();await expect(page.getByLabel('Formato')).toHaveValue('interativo');const u=new URL(await page.locator('#whatsapp-contact').getAttribute('href'));expect(u.searchParams.get('text')).toContain('*Formato:* Filme + Convite Interativo');});


test('prévia tenta novamente após erro e preserva controle manual com movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/abertura-lia.mp4', route => route.abort());
  await page.goto('/');
  const play = page.getByRole('button', { name: 'Reproduzir prévia' });
  await expect(play).toBeVisible();
  await play.click();
  const retry = page.getByRole('button', { name: 'Tentar de novo' });
  await expect(retry).toBeVisible();
  await expect(page.locator('#teaser')).toHaveCSS('opacity', '0');
  await page.unroute('**/abertura-lia.mp4');
  await retry.click();
  await expect.poll(() => page.locator('#teaser').evaluate(video => video.currentTime)).toBeGreaterThan(.1);
});

test('convites mantêm capas utilizáveis se o CSS falhar e ofertas decodificam as imagens', async ({ page }) => {
  await page.route('**/c/**/*.css?*', route => route.abort());
  await page.goto('/#trabalhos');
  for (const name of ['Abrir convite da Lia', 'Abrir convite da Clara', 'Abrir filme do Miguel']) {
    await expect(page.getByRole('link', { name })).toBeVisible();
  }
  await expect(page.locator('miguel-convite .invite-menu')).toBeHidden();
  const images = await page.locator('.offer-art img').evaluateAll(async nodes => {
    await Promise.all(nodes.map(image => image.decode()));
    return nodes.map(image => ({ width: image.naturalWidth, height: image.naturalHeight }));
  });
  expect(images).toHaveLength(2);
  for (const image of images) {
    expect(image.width).toBeGreaterThan(0);
    expect(image.height).toBeGreaterThan(0);
  }
});

test('orçamento exige nome, mostra a prévia e inclui WhatsApp de retorno', async ({ page }) => {
  await page.goto('/#orcamento');
  const preview = page.locator('#quote-preview');
  await expect(preview).toContainText('Oi, Lumévia! Vim pelo site e gostaria de pedir um orçamento.');
  await expect(preview).not.toContainText('Nome:');
  await expect(page.getByLabel('Nome', { exact: true })).toHaveAttribute('required', '');
  await expect(page.getByText('Nada do que você digitar aqui é armazenado neste site')).toBeVisible();

  await page.getByRole('link', { name: 'Continuar no WhatsApp' }).click();
  await expect(page).toHaveURL(/#orcamento$/);
  await expect(page.locator('#status')).toHaveText('Informe seu nome para continuar no WhatsApp.');

  await page.getByLabel('Nome', { exact: true }).fill('Ana Luísa');
  await page.getByLabel('WhatsApp para retorno (opcional)').fill('(43) 99999-9999');
  await page.getByLabel('Ocasião').selectOption('infantil');
  await expect(preview).toContainText('Nome: Ana Luísa');
  await expect(preview).toContainText('WhatsApp para retorno: (43) 99999-9999');
  await expect(preview).toContainText('Ocasião: Aniversário infantil');
  const draft = new URL(await page.locator('#whatsapp-contact').getAttribute('href'));
  expect(draft.searchParams.get('text')).toContain('*WhatsApp para retorno:* (43) 99999-9999');
});

test('constelação revela o convite sem gesto', async ({ page }) => {
  await page.goto('/c/noite-das-constelacoes/');
  const clara = page.locator('clara-convite');
  await clara.getByRole('button', { name: 'Reproduzir abertura' }).click();
  await expect(clara.getByRole('button', { name: 'Revelar sem gesto' })).toBeVisible({ timeout: 20000 });
  await clara.getByRole('button', { name: 'Revelar sem gesto' }).click();
  await expect(clara.getByRole('heading', { name: 'Clara', exact: true })).toBeVisible();
  await expect(clara.getByRole('button', { name: 'Evento', exact: true })).toBeVisible();
  await expect(clara.getByRole('button', { name: 'Ver novamente' })).toBeVisible();
});
