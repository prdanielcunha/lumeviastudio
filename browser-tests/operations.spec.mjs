import {test, expect} from '@playwright/test';

const mock = `
const user = {uid:'tester',displayName:'Equipe de teste'};
const docs = new Map([['admins/tester',{active:true}]]);
const handlers = new Map();
let sequence = 0;
const timestamp = () => ({seconds:0,nanoseconds:0,toDate:() => new Date()});
const read = path => ({id:path.split('/').at(-1),data:() => docs.get(path),exists:() => docs.has(path)});
const query = path => ({docs:[...docs.keys()].filter(key => key.startsWith(path+'/') && key.split('/').length === path.split('/').length+1).map(read)});
const notify = () => { for (const [path, callback] of handlers) callback(query(path)); };
export const connect = async () => ({auth:{currentUser:user},db:{}});
export const getRedirectResult = async () => {};
export const onAuthStateChanged = (_,cb) => queueMicrotask(() => cb(user));
export const collection = (_, ...parts) => parts.join('/');
export const doc = (root, ...parts) => typeof root === 'string' ? root+'/'+(parts[0] || 'history-'+(++sequence)) : parts.join('/');
export const getDoc = async path => read(path);
export const getDocs = async path => query(path);
export const serverTimestamp = timestamp;
export const Timestamp = {fromDate: value => value};
export const onSnapshot = (path,cb) => { handlers.set(path,cb);queueMicrotask(() => cb(query(path)));return () => handlers.delete(path); };
export async function runTransaction(_,callback) {
  const writes=[];
  const response=await callback({
    get:async path => read(path),
    set:(path,data) => writes.push(() => docs.set(path,data)),
    update:(path,data) => writes.push(() => docs.set(path,{...docs.get(path),...data})),
    delete:path => writes.push(() => docs.delete(path))
  });
  for(const write of writes) write();
  notify();
  return response;
}
`;

test.beforeEach(async ({page}) => {
  await page.route('**/cloud.js',route => route.fulfill({contentType:'application/javascript',body:mock}));
  await page.goto('/studio/');
  await expect(page.getByRole('heading',{name:'Fila de produção'})).toBeVisible();
});

test('conduz a encomenda, protege a revisão e publica apenas explicitamente',async ({page}) => {
  const tap = (name) => page.getByRole('button',{name,exact:true}).click();
  const form = page.locator('#operation dialog');
  const fill = (name,value) => form.getByLabel(name,{exact:true}).fill(value);
  const select = (name,label) => form.getByRole('combobox',{name,exact:true}).selectOption({label});
  const save = async () => {
    await form.getByRole('button',{name:'Salvar',exact:true}).click();
    await expect(form).not.toBeVisible();
  };

  await tap('Clientes e eventos');
  await tap('Novo cliente');
  await fill('Nome','Cliente de teste');
  await save();
  await tap('Novo evento');
  await fill('Nome do evento','Celebração de teste');
  await select('Cliente','Cliente de teste');
  await fill('Data','2028-01-25');
  await fill('Local','Salão fictício');
  await save();

  await tap('Fila de produção');
  await tap('Novo pedido');
  await fill('Nome do trabalho','Encomenda de teste');
  await select('Cliente','Cliente de teste');
  await select('Evento','Celebração de teste');
  await select('Produto','Magic');
  await save();
  await tap('Avançar para Briefing');
  await tap('Editar briefing');
  await fill('Briefing','Arte e revelação por movimento do dedo.');
  await save();
  await tap('Avançar para Proposta');
  await tap('Editar proposta');
  await fill('Proposta comercial','Entrega digital.');
  await fill('Aceite da proposta (data, pessoa ou referência)','Aceite registrado no teste.');
  await fill('Preço vendido (R$)','120');
  await fill('Custo estimado (R$)','70');
  await save();
  await expect(page.getByText(/Margem estimada: R\$\s+50,00/)).toBeVisible();
  await tap('Avançar para Produção');

  await tap('Adicionar item');
  await fill('Título','Revelação');
  await select('Tipo','Animação');
  await save();
  await tap('Criar composição');
  await page.locator('[name=expires]').fill('2099-01-15');
  await tap('Salvar rascunho');
  await tap('Operação');
  await tap('Registrar versão');
  await fill('Identificação da versão','Primeira prova');
  await save();
  await tap('Avançar para Revisão');
  await tap('Registrar aprovação');
  await fill('Quem aprovou','Equipe de teste');
  await fill('Data do aceite','2027-12-01');
  await fill('Evidência e escopo do aceite','Aceite do conteúdo da primeira prova.');
  await form.getByRole('button',{name:'Salvar',exact:true}).click();
  await expect(form.getByText(/Conclua o checklist/)).toBeVisible();
  await tap('Fechar');
  await tap('Checklist');
  for (const check of await form.getByRole('combobox').all()) await check.selectOption('Aprovado');
  await save();
  await tap('Registrar aprovação');
  await fill('Quem aprovou','Equipe de teste');
  await fill('Data do aceite','2027-12-01');
  await fill('Evidência e escopo do aceite','Aceite do conteúdo da primeira prova.');
  await save();
  await tap('Avançar para Publicação');
  await expect(page.getByRole('link',{name:'Abrir convite publicado'})).not.toBeVisible();
  await tap('Abrir composição');
  await page.locator('#editor [name=name]').fill('Alteração não aprovada');
  await tap('Publicar aprovado');
  await expect(page.locator('#status')).toContainText('versão aprovada atual');
  await page.locator('#editor [name=name]').fill('Celebração de teste');
  await tap('Publicar aprovado');
  await expect(page.locator('#status')).toContainText('Convite publicado');
  await tap('Operação');
  await tap('Avançar para Entrega');
  await tap('Registrar entrega');
  await fill('Data','2027-12-02');
  await fill('Canal ou formato entregue','Link do convite');
  await save();
  await expect(page.getByText('Entrega registrada.',{exact:true})).toBeVisible();
  await tap('Histórico');
  await expect(page.getByText('Convite publicado · V1',{exact:true})).toBeVisible();
});

test('mantém a divulgação do vídeo do Davi pendente e cabe no iPhone',async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Leads e anúncios'}).click();
  await expect(page.getByRole('heading',{name:'Vídeo do aniversário do Davi'})).toBeVisible();
  await expect(page.getByText('Pendente de validação',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Revisar autorização'}).click();
  const form = page.locator('#operation dialog');
  await form.getByLabel('Autorização de divulgação').selectOption('Autorizado no escopo registrado');
  await form.getByRole('button',{name:'Salvar',exact:true}).click();
  await expect(form.getByText('Informe o canal e a evidência da autorização de divulgação.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
