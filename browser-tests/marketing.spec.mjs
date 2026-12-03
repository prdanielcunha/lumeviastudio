import { test, expect } from '@playwright/test';

const instagram = 'https://www.instagram.com/lumeviastudio/';

for (const [label, value] of [['Filme de Convite', 'filme'], ['Filme + Convite Interativo', 'interativo']]) {
  test(`preserva ${label} no orçamento e prepara o encaminhamento`, async ({ page, context }) => {
    await context.route(instagram, route => route.fulfill({ contentType: 'text/html', body: '<title>Instagram · teste de destino</title>' }));
    await page.goto('/');
    await page.getByRole('link', { name: `Pedir orçamento para ${label}`, exact: true }).click();
    await expect(page).toHaveURL(/#orcamento$/);
    await expect(page.getByLabel('Formato')).toHaveValue(value);
    await page.getByLabel('Ocasião').selectOption('15 anos');
    await page.getByLabel('Tema').fill('Constelações — teste');
    await page.getByRole('button', { name: 'Copiar resumo' }).click();
    await expect(page.getByLabel('Resumo do orçamento')).toHaveValue(
      `Oi, Lumévia! Gostaria de um orçamento para um convite.\nFormato: ${label}\nOcasião: 15 anos\nTema: Constelações — teste\nData aproximada: Ainda não sei`
    );
    const popup = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Conversar no Instagram' }).click();
    await expect(await popup).toHaveURL(instagram);
  });
}

test('o convite fictício é identificado e a demo separada abre uma revelação real', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('figure', { name: 'Convite demonstrativo · Evento fictício' })).toBeVisible();
  await page.getByRole('link', { name: 'Testar a revelação' }).click();
  await expect(page).toHaveURL(/\/c\/demo\/$/);
  await page.getByRole('button', { name: 'Revelar sem gesto' }).click();
  await expect(page.getByRole('button', { name: 'Repetir' })).toBeVisible();
});

for (const [width, height] of [[360, 780], [390, 844], [430, 932], [390, 670], [1280, 800]]) {
  test(`a capa mostra o convite e o orçamento em ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.hero .primary')).toBeInViewport();
    await expect(page.locator('.invitation')).toBeInViewport({ ratio: 1 });
    const layout = await page.evaluate(() => ({
      screen: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      art: document.querySelector('.invitation img').naturalWidth,
      transition: getComputedStyle(document.querySelector('.hero .primary')).transitionDuration
    }));
    expect(layout.document).toBe(layout.screen);
    expect(layout.art).toBe(780);
    expect(layout.transition).toBe('0s');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused();
    if (width < 760) {
      const menu = page.getByLabel('Menu', { exact: true });
      await menu.press('Enter');
      await expect(page.locator('.mobile-menu')).toHaveAttribute('open', '');
      await menu.press('Escape');
      await expect(page.locator('.mobile-menu')).not.toHaveAttribute('open', '');
    }
  });
}
