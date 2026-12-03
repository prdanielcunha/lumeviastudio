import { test, expect } from '@playwright/test';

test('filme, revelação separada e orçamento com formato selecionado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'A festa começa antes da festa.' })).toBeVisible();
  await expect(page.locator('#teaser')).not.toHaveAttribute('src', /.+/);

  await page.getByRole('link', { name: 'Assistir ao filme', exact: true }).click();
  const film = page.getByRole('dialog', { name: 'O Trem da Lia' });
  await expect(film).toBeVisible();
  await expect(film.locator('video')).toHaveAttribute('src', /o-trem-da-lia\.mp4$/);
  await film.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(film).toBeHidden();

  await expect(page.getByRole('link', { name: 'Testar a revelação' })).toHaveAttribute('href', './c/demo/');
  await page.getByRole('link', { name: 'Quero o filme', exact: true }).click();
  await expect(page.getByLabel('Formato')).toHaveValue('filme');
  await page.getByRole('link', { name: 'Quero filme + interativo', exact: true }).click();
  await expect(page.getByLabel('Formato')).toHaveValue('interativo');
  await expect(page.getByRole('link', { name: 'Conversar no Instagram' })).toHaveAttribute('href', 'https://www.instagram.com/lumeviastudio/');
});

test('layout sem rolagem horizontal, duas ofertas e FAQ', async ({ page }) => {
  await page.goto('/');
  const sizes = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.width + 1);
  await expect(page.locator('.offers article')).toHaveCount(2);
  await page.getByText('Precisa instalar algo?', { exact: true }).click();
  await expect(page.locator('.faq details[open]')).toHaveCount(1);
});
