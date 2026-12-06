import { expect, test } from '@playwright/test';

test('confirmação pelo link publicado envia a resposta antes de mostrar sucesso', async ({page}) => {
  const id = '123e4567-e89b-42d3-a456-426614174000';
  await page.route('**/cloud.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `
      const auth = {currentUser: null};
      export const connect = async () => ({auth,db:{}});
      export const onAuthStateChanged = (auth,callback) => { callback(auth.currentUser); return () => {}; };
      export const doc = (_, ...path) => path.join('/');
      export const getDoc = async () => ({exists: () => true, data: () => ({
        name:'Aniversário de teste', venue:'Salão', video:'/assets/vitrine/passagem-secreta-miguel-v2.mp4',
        published:true, expiresAt:{toMillis:()=>Date.now()+60000}
      })});
    `
  }));
  await page.route('**/api/healthz', route => route.fulfill({json:{guestRsvpEnabled:true}}));
  let draft;
  let respond;
  await page.route('**/api/invites/' + id + '/rsvp', async route => {
    draft = route.request().postDataJSON();
    await new Promise(resolve => { respond = resolve; });
    await route.fulfill({ json: { ok:true } });
  });
  await page.goto('/c/' + id + '#presenca');
  const dialog = page.getByRole('dialog', {name:'Confirme sua presença'});
  await dialog.getByLabel('Seu nome').fill('Convidado Teste');
  await dialog.getByLabel('Pessoas, incluindo você').fill('2');
  await dialog.getByRole('button',{name:'Enviar confirmação'}).click();
  await expect(dialog.getByRole('status')).toHaveText('Enviando sua resposta…');
  await expect.poll(() => draft).toEqual({
    token: expect.stringMatching(/^[0-9a-f]{64}$/), name:'Convidado Teste', attending:true, partySize:2
  });
  const token = draft.token;
  respond();
  await expect(dialog.getByRole('status')).toHaveText('Presença confirmada.');
  await dialog.getByLabel('Você vai?').selectOption('no');
  await dialog.getByRole('button',{name:'Enviar confirmação'}).click();
  await expect.poll(() => draft).toEqual({token, name:'Convidado Teste', attending:false, partySize:0});
  respond();
  await expect(dialog.getByRole('status')).toHaveText('Ausência registrada.');
  await dialog.getByRole('button',{name:'Fechar'}).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('miguel-convite').getByRole('button',{name:'Assistir ao filme',exact:true})).toBeVisible();
});
