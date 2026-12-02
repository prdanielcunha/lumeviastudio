import {publicFields} from '../model.js';

export const stages = ['Pedido', 'Briefing', 'Proposta', 'Produção', 'Revisão', 'Publicação', 'Entrega'];
export const priorities = ['Alta', 'Normal', 'Baixa'];
export const statuses = ['Ativo', 'Aguardando cliente', 'Bloqueado', 'Concluído', 'Arquivado'];
export const payments = ['Pendente', 'Sinal recebido', 'Quitado'];
export const requiredChecks = new Set(['ios','layout','rights','delivery']);
export const checks = [
  ['ios', 'Safari em iPhone físico'],
  ['whatsapp', 'Abertura pelo WhatsApp'],
  ['android', 'Chrome em Android'],
  ['layout', 'Layout, textos e áreas de toque em retrato'],
  ['video', 'Vídeo, áudio e transição, quando aplicáveis'],
  ['gesture', 'Varinha, toque e alternativa sem arraste, quando aplicáveis'],
  ['links', 'Botões, janelas, localização e RSVP, quando aplicáveis'],
  ['rights', 'Dados, privacidade e direitos das mídias'],
  ['delivery', 'Link HTTPS ou arquivo final abre e carrega'],
];
export const nextActions = [
  'Completar o briefing', 'Preparar a proposta', 'Registrar o aceite da proposta',
  'Preparar a composição e criar uma versão', 'Concluir o checklist e registrar a aprovação',
  'Publicar manualmente ou preparar os arquivos', 'Registrar a entrega ao cliente',
];
export const exampleDavi = {
  id: 'davi-interno', type: 'example', name: 'Vídeo do aniversário do Davi',
  clearance: 'Pendente de validação', channel: '', evidence: '',
  notes: 'Referência interna. Validar autorização dos responsáveis, direitos de imagem, personagens, trilha e o canal de uso antes de divulgar.',
};
export const concepts = [
  {name:'Varinha luminosa', effect:'wand', style:'Fantasia cinematográfica', detail:'A ponta acompanha o dedo e revela a arte.', tone:'wand'},
  {name:'Lanterna', effect:'lantern', style:'Aventura', detail:'O feixe ilumina partes da arte durante o gesto.', tone:'lantern'},
  {name:'Pincel mágico', effect:'brush', style:'Artístico', detail:'O movimento do pincel revela cores e detalhes.', tone:'brush'},
  {name:'Baú', effect:'chest', style:'Aventura', detail:'O toque aciona a animação de abertura.', tone:'chest'},
  {name:'Livro encantado', effect:'book', style:'Fantasia cinematográfica', detail:'A abertura do livro apresenta o convite.', tone:'book'},
  {name:'Envelope', effect:'envelope', style:'Clássico', detail:'O toque aciona a abertura do envelope.', tone:'envelope'},
];
export const packageDetails = {
  Digital: ['Arte personalizada e botões. Um estático sem botões pode ser orçado à parte.', '49,90'],
  Magic: ['Arte, revelação pelo dedo com varinha ou outro efeito validado, trilha, elementos clicáveis e janelas interativas.', '99,90'],
  Cinema: ['Modelo personalizável com trilha e vídeo MP4 de até 30 s.', '149,90'],
  'Cinema Experience': ['Filme de até 40 s, transição, revelação, animações, elementos clicáveis e janelas interativas.', '219,90'],
  Signature: ['Roteiro e cenas do zero, com entrega em MP4.', 'A partir de R$ 299,90'],
  'Signature Experience': ['Filme original, efeito sob medida, site, elementos clicáveis, janelas e minivídeo.', 'A partir de R$ 449,90'],
};
export function margin(price, cost) {
  if (price == null || cost == null) return null;
  const amount = Math.round((price - cost) * 100) / 100;
  return {amount, percent: price > 0 ? amount / price * 100 : null};
}
export function snapshotOf(project) {
  return {...publicFields(project), expires: String(project.expires ?? ''), product: String(project.product ?? '')};
}
export function sameComposition(version, project) {
  return JSON.stringify(Object.entries(version.composition).sort()) ===
    JSON.stringify(Object.entries(snapshotOf(project)).sort());
}
export function transitionError(job, stage, context) {
  if (stages.indexOf(stage) <= stages.indexOf(job.stage)) return '';
  if (stages.indexOf(stage) > stages.indexOf(job.stage) + 1) return 'Avance uma etapa por vez.';
  if (stage === 'Briefing' && (!job.clientId || !job.eventId)) return 'Vincule o cliente e o evento ao pedido.';
  if (stage === 'Proposta' && !job.brief?.trim()) return 'Preencha o briefing antes de preparar a proposta.';
  if (stage === 'Produção' && (!job.proposal?.trim() || !job.proposalAccepted || job.price == null)) return 'Registre proposta, aceite e preço vendido antes de produzir.';
  if (stage === 'Revisão' && !context.version) return 'Registre uma versão para revisão.';
  if (stage === 'Publicação' && !context.approval) return 'A versão atual precisa de aprovação registrada.';
  return '';
}
export function validateExample(record) {
  if (record.clearance === 'Autorizado no escopo registrado' && (!record.channel?.trim() || !record.evidence?.trim())) {
    throw Error('Informe o canal e a evidência da autorização de divulgação.');
  }
}
