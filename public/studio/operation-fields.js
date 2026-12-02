import {effectCatalog} from '../effects.js';
import {catalog} from '../catalog.js';
import {checks, requiredChecks, payments, priorities, statuses} from './operation-model.js';

export const mediaTypes = ['Referência', 'Imagem', 'Vídeo', 'Trilha', 'Personagem', 'Componente interativo'];
export const componentTypes = ['Roteiro', 'Cena', 'Arte', 'Animação', 'Elemento clicável', 'Janela interativa'];
export const clearance = ['Pendente de validação', 'Autorizado no escopo registrado', 'Uso interno', 'Uso negado'];
export const productNames = ['Convite estático', ...catalog.map(p => p.name)];
export const definitions = {
  job: ['Pedido', [
    ['name','Nome do trabalho','required'], ['clientId','Cliente','client'], ['eventId','Evento','event'],
    ['product','Produto',productNames], ['modelId','Modelo reutilizável','model'],
    ['priority','Prioridade',priorities], ['status','Status',statuses.filter(s => s !== 'Concluído')],
    ['deadline','Prazo de entrega','date'], ['next','Próximo passo'],
    ['request','Pedido do cliente','area'], ['brief','Briefing','area'], ['proposal','Proposta comercial','area'],
    ['proposalAccepted','Aceite da proposta (data, pessoa ou referência)','area'],
    ['cost','Custo estimado (R$)','money'], ['price','Preço vendido (R$)','money'],
    ['payment','Pagamento',payments], ['paid','Valor recebido (R$)','money'],
    ['paymentNote','Data, forma ou comprovante do pagamento','area'],
  ]],
  client: ['Cliente', [
    ['name','Nome','required'], ['phone','Telefone / WhatsApp','tel'], ['email','E-mail','email'], ['notes','Observações','area'],
  ]],
  event: ['Evento', [
    ['name','Nome do evento','required'], ['clientId','Cliente','client'], ['category','Tipo de evento'],
    ['date','Data','date'], ['time','Horário','time'], ['venue','Local'], ['address','Endereço'], ['notes','Observações','area'],
  ]],
  model: ['Modelo', [
    ['name','Nome do modelo','required'], ['category','Tipo de evento'], ['style','Estilo'],
    ['customization','Nível de personalização',['Essencial','Personalizável','Sob medida']],
    ['days','Prazo estimado em dias','number'], ['priceMin','Preço inicial (R$)','money'], ['priceMax','Preço máximo (R$)','money'],
    ['product','Produto',productNames], ['state','Estado',['Em preparação','Em teste','Validado para reuso']],
    ['cover','Capa (link HTTPS)','url'], ['assetId','Ativo da biblioteca','asset'],
    ['effect','Efeito de composição',Object.entries(effectCatalog).map(([id,effect]) => [id,effect.title || id])],
    ['description','Descrição e partes reutilizáveis','area'], ['evidence','Registro de validação ou referência','area'],
  ]],
  asset: ['Ativo', [
    ['name','Nome','required'], ['category','Tipo',mediaTypes], ['url','Arquivo ou referência (link HTTPS)','url'],
    ['clearance','Permissão de uso',clearance], ['evidence','Licença, escopo ou autorização','area'],
    ['notes','Origem e observações','area'],
  ]],
  component: ['Item de produção', [
    ['name','Título','required'], ['category','Tipo',componentTypes], ['order','Ordem','number'],
    ['state','Status',['A fazer','Em produção','Para revisão','Pronto']], ['assetId','Ativo da biblioteca','asset'],
    ['url','Arquivo ou referência (link HTTPS)','url'], ['notes','Conteúdo, comportamento ou instrução','area'],
  ]],
  lead: ['Lead', [
    ['name','Nome ou referência','required'], ['clientId','Cliente cadastrado','client'], ['product','Interesse',productNames],
    ['channel','Canal de origem'], ['state','Status',['Novo','Em contato','Proposta enviada','Ganho','Perdido']],
    ['next','Próxima ação'], ['followup','Retorno em','date'], ['notes','Observações','area'],
  ]],
  opportunity: ['Oportunidade de anúncio', [
    ['name','Nome','required'], ['channel','Canal pretendido'], ['product','Produto',productNames],
    ['exampleId','Exemplo vinculado','example'], ['budget','Orçamento estimado (R$)','money'],
    ['state','Status',['Ideia','Em preparação','Em análise','Aprovada internamente','Encerrada']],
    ['next','Próxima ação'], ['notes','Público, oferta ou hipótese','area'],
  ]],
  example: ['Exemplo de divulgação', [
    ['name','Título','required'], ['url','Referência interna (link HTTPS)','url'],
    ['clearance','Autorização de divulgação',clearance], ['channel','Canais e finalidade autorizados'],
    ['evidence','Evidência da autorização e licenças','area'], ['notes','Observações','area'],
  ]],
  decision: ['Decisão aprovada', [
    ['name','Decisão','required'], ['jobId','Trabalho vinculado','job'], ['by','Quem aprovou','required'],
    ['date','Data da aprovação','date-required'], ['notes','Decisão e contexto','area-required'],
  ]],
  version: ['Nova versão', [
    ['name','Identificação da versão','required'], ['url','Link para a prova ou arquivo final (HTTPS)','url'],
    ['notes','Alterações desta versão','area'],
  ]],
  review: ['Checklist da versão', [
    ...checks.map(([key,label]) => [key,label,requiredChecks.has(key) ? ['Pendente','Aprovado','Falhou'] : ['Pendente','Aprovado','Não se aplica','Falhou']]),
    ['notes','Evidências, aparelho testado e justificativas','area'],
  ]],
  feedback: ['Retorno de revisão', [
    ['name','Assunto','required'], ['by','Quem solicitou','required'], ['notes','Ajustes solicitados','area-required'],
  ]],
  approval: ['Aprovação da versão', [
    ['name','Identificação do aceite','required'], ['by','Quem aprovou','required'],
    ['date','Data do aceite','date-required'], ['notes','Evidência e escopo do aceite','area-required'],
  ]],
  delivery: ['Registro de entrega', [
    ['name','Identificação da entrega','required'], ['date','Data','date-required'],
    ['channel','Canal ou formato entregue','required'], ['url','Link da entrega, se houver (HTTPS)','url'],
    ['notes','Comprovante ou observações','area'],
  ]],
};

export const formSections = {
  job: [
    ['Pedido e agenda',['name','clientId','eventId','product','modelId','priority','status','deadline','next','request']],
    ['Briefing',['brief']], ['Proposta',['proposal','proposalAccepted','cost','price']],
    ['Pagamento',['payment','paid','paymentNote']],
  ],
};
