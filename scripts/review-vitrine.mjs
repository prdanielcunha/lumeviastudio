import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const local = 'http://127.0.0.1:4173/';
const published = 'https://lumevia.millionsnest.com/';
for (let attempt = 0; attempt < 30; attempt += 1) {
  const ready = await fetch(local).then(response => response.ok).catch(() => false);
  if (ready) break;
  await new Promise(resolve => setTimeout(resolve, 400));
}

function contrast(a, b) {
  function luminance(value) {
    return value.match(/../g).map(part => parseInt(part, 16) / 255)
      .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
      .reduce((sum, channel, i) => sum + channel * [.2126, .7152, .0722][i], 0);
  }
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + .05) / (low + .05);
}
for (const [foreground, background] of [
  ['fbf5eb','0b101d'], ['efd2a9','405c87'], ['e0e4ef','405c87'],
  ['d4dae8','405c87'], ['535661','f4efe6'], ['171a24','efd2a9'],
  ['c7cddd','141e31'], ['c7cddd','0d1424'], ['b6bece','090e1a']
]) {
  const score = contrast(foreground, background);
  assert.ok(score >= 4.5, `${foreground} / ${background}: ${score}`);
  console.log(`Contraste ${foreground} / ${background}: ${score.toFixed(2)}:1`);
}

const browser = await chromium.launch();
try {
  for (const [name, width, height] of [['desktop',1280,800], ['celular-390',390,844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.goto(local, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `review/proposta-${name}.jpg`, type: 'jpeg', quality: 92 });
    await page.screenshot({ path: `review/pagina-completa-${name}.jpg`, type: 'jpeg', quality: 90, fullPage: true });
    await page.getByRole('link', { name: 'Pedir orçamento para Filme + Convite Interativo', exact: true }).click();
    await page.getByLabel('Ocasião').selectOption('15 anos');
    await page.getByLabel('Tema').fill('Constelações');
    await page.getByLabel('Data aproximada').fill('Agosto de 2027');
    await page.locator('#orcamento').scrollIntoViewIfNeeded();
    await page.locator('#orcamento').screenshot({ path: `review/orcamento-${name}.jpg`, type: 'jpeg', quality: 92 });
    await page.goto(published, { waitUntil: 'load', timeout: 45000 });
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `review/publicado-${name}.jpg`, type: 'jpeg', quality: 92 });
    const old = await readFile(`review/publicado-${name}.jpg`, 'base64');
    const updated = await readFile(`review/proposta-${name}.jpg`, 'base64');
    await page.setViewportSize({width: width * 2 + 72, height: height + 102});
    await page.setContent(`<meta charset="utf-8"><style>
      body{background:#141b2b;color:#f4efe6;font:500 18px system-ui;margin:24px}
      h1{font-size:16px;margin:0 0 12px;color:#c7cddd}main{display:flex;gap:24px}
      figure{margin:0}figcaption{font-weight:650;margin-bottom:8px}img{display:block}
      </style><h1>Lumévia Studio · Primeira tela · ${width} × ${height} px por versão</h1>
      <main><figure><figcaption>Site publicado</figcaption><img width="${width}" height="${height}" src="data:image/jpeg;base64,${old}"></figure>
      <figure><figcaption>Nova vitrine</figcaption><img width="${width}" height="${height}" src="data:image/jpeg;base64,${updated}"></figure></main>`);
    await page.screenshot({path:`review/comparativo-${name}.jpg`, type:'jpeg', quality:92});
    await page.close();
  }

  const filePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await filePage.goto(pathToFileURL(resolve('review/Lumevia_Vitrine.html')).href);
  await filePage.getByRole('link', { name: 'Pedir orçamento para Filme de Convite', exact: true }).click();
  assert.equal(await filePage.getByLabel('Formato').inputValue(), 'filme');
  assert.equal(await filePage.locator('.invitation img').evaluate(img => img.naturalWidth), 780);
  assert.equal(await filePage.getByRole('link', { name: 'Testar a revelação' }).getAttribute('href'), published + 'c/demo/');
  console.log('HTML portátil testado em file:// com arte e seleção de oferta.');

  const gallery = await browser.newPage();
  for (const [capture, width, height] of [
    ['comparativo-desktop', 1000, 350],
    ['comparativo-celular-390', 670, 740],
    ['pagina-completa-desktop', 580, 1550],
    ['orcamento-celular-390', 270, 540]
  ]) {
    await gallery.setViewportSize({width, height});
    const bytes = await readFile('review/' + capture + '.jpg', 'base64');
    await gallery.setContent('<style>body{margin:0;background:#141b2b}img{max-width:100vw;max-height:100vh;display:block;margin:auto}</style><img src="data:image/jpeg;base64,' + bytes + '">');
    const thumbnail = await gallery.screenshot({type:'jpeg', quality:52});
    for (const chunk of thumbnail.toString('base64').match(/.{1,8000}/g)) {
      console.log('GALLERY|' + capture + '|' + chunk);
    }
  }
} finally {
  await browser.close();
}
