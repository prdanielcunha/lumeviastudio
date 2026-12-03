import { test, expect } from '@playwright/test';

test('filme da Lia na vitrine e orçamento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'A festa começa antes da festa.' })).toBeVisible();
  await expect(page.locator('#teaser')).not.toHaveAttribute('src', /.+/);
  const train = page.locator('#lia-trem');
  await train.getByRole('button', { name: 'Assistir ao filme', exact: true }).click();
  await expect(train.locator('video')).toBeVisible();
  await expect(train.locator('source')).toHaveAttribute('src', /o-trem-da-lia\.mp4\?v=3$/);
  await expect(train.locator('video')).toHaveAttribute('playsinline', '');
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);

  await train.getByRole('button', { name: 'Revelar sem gesto' }).click();
  await expect(train.getByRole('heading', { name: 'Lia faz 2' })).toBeVisible();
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

test('players na página, convite da Lia e constelação aprovada com três painéis', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Experimentar um convite', exact: true }).click();
  await expect(page).toHaveURL(/#filme-trem$/);
  await page.getByRole('button', { name: 'O Sopro da Lia', exact: true }).click();
  await expect(page.locator('#lia-trem')).toBeHidden();
  const sopro = page.locator('#lia-sopro');
  await expect(sopro.getByRole('button', { name: 'Assistir ao filme' })).toBeVisible();
  await sopro.getByRole('button', { name: 'Assistir ao filme' }).click();
  await expect(sopro.locator('video')).toHaveAttribute('playsinline', '');
  await sopro.getByRole('button', { name: 'Revelar sem gesto' }).click();
  await expect(sopro.getByRole('heading', { name: 'Lia faz 2' })).toBeVisible();

  await page.getByRole('button', { name: 'Assistir ao filme do casal' }).click();
  await expect(page.locator('#filme-casal source')).toHaveAttribute('src', /helena-e-tomas\.mp4$/);
  await page.getByRole('link', { name: 'Quero um filme de casamento' }).click();
  await expect(page.getByRole('combobox', { name: 'Ocasião', exact: true })).toHaveValue('casamento');
  await expect(page.getByLabel('Formato')).toHaveValue('filme');

  const clara = page.locator('#constelacoes-na-vitrine clara-convite');
  await clara.getByRole('button', { name: 'Reproduzir abertura' }).click();
  const skip = clara.getByRole('button', { name: 'Pular abertura', exact: true });
  const next = clara.locator('#next-star');
  await expect(next.or(skip).filter({ visible: true })).toBeVisible();
  if (await skip.isVisible()) await skip.click();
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
