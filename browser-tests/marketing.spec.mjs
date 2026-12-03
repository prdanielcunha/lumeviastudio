import { test, expect } from '@playwright/test';

test('filme, revelação separada e orçamento com formato selecionado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'A festa começa antes da festa.' })).toBeVisible();
  await expect(page.locator('#teaser')).not.toHaveAttribute('src', /.+/);

  await page.getByRole('link', { name: 'Assistir ao filme da Lia', exact: true }).click();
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

test('portfólio, casamento e retorno dos convites oficiais ao orçamento', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Experimentar o convite', exact: true })).toHaveAttribute('href', '/c/sopro-da-lia/');
  await page.getByRole('link', { name: 'Assistir ao filme do casal', exact: true }).click();
  const wedding = page.getByRole('dialog', { name: 'Helena & Tomás' });
  await expect(wedding.locator('video')).toHaveAttribute('src', /helena-e-tomas\.mp4$/);
  await wedding.getByRole('button', { name: 'Quero um convite assim' }).click();
  await expect(page.getByRole('combobox', { name: 'Ocasião', exact: true })).toHaveValue('casamento');
  await expect(page.getByLabel('Formato')).toHaveValue('filme');
  await page.getByRole('link', { name: 'Experimentar o convite da Clara' }).click();
  await page.getByRole('button', { name: 'Abrir convite', exact: true }).click();
  const reveal = page.getByRole('button', { name: 'Revelar convite', exact: true });
  const skip = page.getByRole('button', { name: 'Pular abertura', exact: true });
  await expect(reveal.or(skip)).toBeVisible();
  if (await skip.isVisible()) await skip.click();
  await reveal.click();
  await expect(page.getByRole('heading', { name: 'Clara', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Pedir um convite assim' }).click();
  await expect(page.getByRole('combobox', { name: 'Ocasião', exact: true })).toHaveValue('quinze-anos');
  await expect(page.getByLabel('Formato')).toHaveValue('interativo');
  await page.goto('/c/sopro-da-lia/');
  await page.getByRole('button', { name: 'Revelar sem gesto' }).click();
  await expect(page.getByRole('heading', { name: 'Lia faz 2' })).toBeVisible();
  await page.getByRole('link', { name: 'Pedir um convite assim' }).click();
  await expect(page.getByRole('combobox', { name: 'Ocasião', exact: true })).toHaveValue('infantil');
  await expect(page.getByLabel('Formato')).toHaveValue('interativo');
});
