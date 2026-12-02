import { test, expect } from '@playwright/test';

test('bancada copia imagem e vídeo separadamente e salva a IA de cada cena', async ({ page }) => {
  await page.addInitScript(() => {
    window.copiedPrompts = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async value => window.copiedPrompts.push(value) }
    });
  });
  await page.goto('/studio/operations.html');
  await page.getByRole('button', { name: 'Explorar demonstração local' }).click();
  await page.getByText('Referências fixas da produção', { exact: false }).click();
  await page.locator('#continuity-form [name=characters]').fill('Personagem original, roupa azul');
  await page.getByRole('button', { name: 'Salvar referências fixas' }).click();

  const scene = page.locator('#scene-list .ops-item').first();
  await scene.locator('[name=speech]').fill('Olá, amigos!');
  await scene.getByText('Áudio e continuidade', { exact: true }).click();
  await scene.locator('[name=referenceNote]').fill('Frame aprovado');
  await scene.getByRole('radio', { name: /Gemini · Nano Banana/ }).check();
  await scene.getByRole('radio', { name: /Grok Imagine/ }).check();
  const image = scene.getByRole('textbox', { name: 'Prompt de imagem', exact: true });
  const video = scene.getByRole('textbox', { name: 'Prompt de vídeo', exact: true });
  await expect(image).toHaveValue(/imagens adicionais somente para a função indicada/);
  await expect(video).toHaveValue(/Anime uma ação curta/);
  await expect(video).toHaveValue(/Personagem original, roupa azul/);
  await expect(video).toHaveValue(/Olá, amigos!/);
  await expect(scene.getByText(/Duração acima do preset/)).toBeVisible();
  await scene.getByRole('button', { name: 'Copiar prompt de imagem' }).click();
  await scene.getByRole('button', { name: 'Copiar prompt de vídeo' }).click();
  expect(await page.evaluate(() => window.copiedPrompts)).toEqual([await image.inputValue(), await video.inputValue()]);

  await scene.getByRole('button', { name: 'Salvar cena' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Explorar demonstração local' }).click();
  await expect(scene.getByRole('radio', { name: /Gemini · Nano Banana/ })).toBeChecked();
  await expect(scene.getByRole('radio', { name: /Grok Imagine/ })).toBeChecked();
  await expect(image).toHaveValue(/Frame aprovado/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();

  await scene.getByRole('radio', { name: /YouTube Create/ }).check();
  await scene.locator('[name=visual]').fill('x'.repeat(1000));
  await expect(scene.getByRole('button', { name: 'Copiar prompt de vídeo' })).toBeDisabled();
  await expect(scene.getByRole('button', { name: 'Copiar prompt de imagem' })).toBeEnabled();
});

test('uma continuação recupera o estado do quadro anterior e separa voz para edição', async ({ page }) => {
  await page.goto('/studio/operations.html');
  await page.getByRole('button', { name: 'Explorar demonstração local' }).click();
  const scenes = page.locator('#scene-list .ops-item');
  const first = scenes.first();
  await first.getByText('Áudio e continuidade', { exact: true }).click();
  await first.locator('[name=endFrame]').fill('Lanterna na mão esquerda, apoiada na mesa.');
  await first.locator('[name=status]').selectOption('Aprovada');
  await first.getByRole('button', { name: 'Salvar cena' }).click();
  await page.getByRole('button', { name: 'Adicionar cena' }).click();
  const next = scenes.nth(1);
  await next.getByText('Áudio e continuidade', { exact: true }).click();
  await next.getByRole('radio', { name: /Continuação direta/ }).check();
  await next.locator('[name=audioMode]').selectOption('voice-later');
  await next.locator('[name=speech]').fill('A luz chegou!');
  await next.getByRole('radio', { name: /Google Flow · Omni/ }).check();
  await expect(next.getByRole('textbox', { name: 'Prompt de vídeo', exact: true })).toHaveValue(/Lanterna na mão esquerda/);
  await expect(next.getByRole('textbox', { name: 'Prompt de vídeo', exact: true })).not.toHaveValue(/A luz chegou!/);
  await expect(next.getByRole('textbox', { name: 'Texto da voz na edição' })).toHaveValue('A luz chegou!');
});
