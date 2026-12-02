import {catalog} from '../catalog.js';
import {checks, concepts, margin, nextActions, packageDetails, priorities, stages, statuses} from './operation-model.js';
import {definitions, formSections, mediaTypes, productNames} from './operation-fields.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[char]);
const money = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
const percent = new Intl.NumberFormat('pt-BR', {style:'percent',maximumFractionDigits:1});
export const currency = value => value == null ? 'A definir' : money.format(value);
export const date = value => value ? String(value).split('-').reverse().join('/') : 'A definir';
export const chip = (label, tone = '') => label ? `<span class="op-chip ${tone}">${esc(label)}</span>` : '';
export const btn = (label, action, id = '', primary = false) =>
  `<button type="button" class="op-btn${primary ? ' primary' : ''}" data-act="${action}" data-id="${esc(id)}">${esc(label)}</button>`;
const empty = message => `<div class="op-empty">${esc(message)}</div>`;
const paragraph = value => value ? `<p>${esc(value)}</p>` : '';
const freeLink = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? esc(url.href) : '';
  } catch { return ''; }
};
const link = (url, label = 'Abrir referência') => freeLink(url) ?
  `<a class="op-btn" target="_blank" rel="noopener noreferrer" href="${freeLink(url)}">${esc(label)}</a>` : '';
export const title = (name, description, action = '') =>
  `<div class="op-head"><div><h1>${esc(name)}</h1><p>${esc(description)}</p></div>${action}</div>`;
const list = (groups, fallback) => groups.length ? `<div class="op-list">${groups.join('')}</div>` : empty(fallback);
const grid = (groups, fallback) => groups.length ? `<div class="op-grid">${groups.join('')}</div>` : empty(fallback);
const card = (heading, tags, body, actions = '') =>
  `<article class="op-card"><h3>${esc(heading)}</h3><div class="op-meta">${tags}</div>${body}${actions ? `<div class="op-actions">${actions}</div>` : ''}</article>`;
const panel = (heading, body) => `<section class="op-panel op-section"><h2>${esc(heading)}</h2>${body}</section>`;
const options = (items, value, placeholder = 'Selecione') =>
  `<option value="">${esc(placeholder)}</option>${items.map(item => {
    const [key, name] = Array.isArray(item) ? item : [item,item];
    return `<option value="${esc(key)}"${String(value ?? '') === String(key) ? ' selected' : ''}>${esc(name)}</option>`;
  }).join('')}`;
const pick = (label, key, items, filters) => `<label class="op-field">${esc(label)}<select name="${key}">${options(items, filters[key], 'Todos')}</select></label>`;
const input = (name, label, value, type) => `<label class="op-field">${esc(label)}<input type="${type}" name="${name}" value="${esc(value)}"${type === 'number' ? ' min="0" step="0.01"' : ' maxlength="120"'}></label>`;
const filtersHtml = (items, values, open) => `<details class="op-panel op-filters"${open ? ' open' : ''}><summary>Filtros${Object.values(values).filter(v => v !== '').length ? ` (${Object.values(values).filter(v => v !== '').length})` : ''}</summary>${items.join('')}${btn('Limpar filtros','clear')}</details>`;
const listOptions = records => records.map(x => [x.id,x.name]);
const fmtMargin = job => {
  const result = margin(job.price, job.cost);
  return result ? `${currency(result.amount)}${result.percent == null ? '' : ` · ${percent.format(result.percent / 100)}`}` : 'A calcular';
};
export const navItems = [
  ['queue','Fila de produção'], ['models','Catálogo de modelos'], ['packages','Pacotes e serviços'],
  ['people','Clientes e eventos'], ['assets','Biblioteca'], ['sales','Leads e anúncios'],
  ['decisions','Decisões aprovadas'], ['history','Histórico'],
];

export function queueView(context) {
  const {get, all, filters:f, filtersOpen, projects} = context;
  const jobs = all('job');
  const active = jobs.filter(x => !['Concluído','Arquivado'].includes(x.status));
  const sorted = jobs.filter(job => Object.entries(f).every(([key,value]) => !value ||
    (key === 'search' ? job.name.toLocaleLowerCase('pt-BR').includes(value.trim().toLocaleLowerCase('pt-BR')) : job[key] === value)))
    .sort((a,b) => Number(['Concluído','Arquivado'].includes(a.status)) - Number(['Concluído','Arquivado'].includes(b.status)) ||
      priorities.indexOf(a.priority) - priorities.indexOf(b.priority) ||
      (a.deadline || '9999').localeCompare(b.deadline || '9999') || a.name.localeCompare(b.name));
  const metrics = [['Trabalhos ativos',active.length], ['Em produção',active.filter(x => x.stage === 'Produção').length],
    ['Em revisão',active.filter(x => x.stage === 'Revisão').length], ['Leads em aberto',all('lead').filter(x => !['Ganho','Perdido'].includes(x.state)).length]];
  const filterFields = [input('search','Buscar trabalho',f.search,'search'), pick('Cliente','clientId',listOptions(all('client')),f),
    pick('Evento','eventId',listOptions(all('event')),f), pick('Produto','product',productNames,f),
    pick('Status','status',statuses,f), pick('Prioridade','priority',priorities,f), pick('Etapa','stage',stages,f)];
  const items = sorted.map(job => {
    const next = job.status === 'Concluído' ? 'Entrega registrada' : job.next || nextActions[stages.indexOf(job.stage)];
    return `<article class="op-card op-row"><div><h3>${esc(job.name)}</h3>
      <div class="op-meta">${[get(job.clientId)?.name,get(job.eventId)?.name,job.product].filter(Boolean).map(esc).join(' · ')}</div>
      <div class="op-meta">${chip(job.stage)}${chip(job.status,job.status === 'Bloqueado' ? 'attention' : '')}${chip(job.priority === 'Alta' ? 'Prioridade alta' : '', 'attention')}</div>
      <p><strong>Próximo passo</strong> ${esc(next)}${job.deadline ? ` · Prazo ${date(job.deadline)}` : ''}</p></div>${btn('Abrir trabalho','open',job.id)}</article>`;
  });
  const existing = projects.filter(p => !get(p.id));
  return title('Fila de produção','Acompanhe os prazos e o próximo passo de cada trabalho.',btn('Novo pedido','new','job',true)) +
    `<div class="op-metrics">${metrics.map(([label,value]) => `<div class="op-metric"><strong>${value}</strong>${label}</div>`).join('')}</div>` +
    filtersHtml(filterFields,f,filtersOpen) + list(items,jobs.length ? 'Nenhum trabalho corresponde aos filtros.' : 'Cadastre o primeiro pedido para iniciar a fila.') +
    (existing.length ? panel('Projetos do editor sem pedido vinculado',list(existing.map(p => card(p.name,chip(p.status),'',btn('Vincular à operação','import',p.id))),'') ) : '');
}

function versionView({all, get, projects}, job) {
  const versions = all('version').filter(x => x.jobId === job.id).sort((a,b) => b.sequence - a.sequence);
  const project = projects.find(x => x.id === job.id);
  return panel('Versões e aprovações',`<div class="op-actions">${btn(project ? 'Abrir composição' : 'Criar composição','composition',job.id)}${project && ['Produção','Revisão'].includes(job.stage) ? btn('Registrar versão','version',job.id) : ''}</div>
    <div class="op-section">${list(versions.map((v,index) => {
      const review = get(v.id + '-review'), approval = get(v.id + '-approval');
      const feedback = all('feedback').filter(x => x.versionId === v.id);
      const checked = checks.filter(([key]) => ['Aprovado','Não se aplica'].includes(review?.[key])).length;
      const composition = v.composition;
      return card(`V${v.sequence} · ${v.name}`,chip(index === 0 ? 'Versão atual' : '') +
        chip(approval ? 'Aprovada' : 'Em revisão',approval ? 'success' : '') + chip(`${checked}/${checks.length} verificações`),
        paragraph(v.notes) + `<details><summary>Composição registrada</summary>${paragraph([composition.name,composition.date,composition.venue].filter(Boolean).join(' · '))}
          <div class="op-actions">${link(composition.art,'Arte')}${link(composition.video,'Filme')}${link(composition.effectVideo,'Animação')}</div>
          ${(v.components ?? []).map(c => paragraph(`${c.category} · ${c.name}
${c.notes || ''}`) + link(c.url,'Abrir item registrado')).join('')}</details>` +
        (approval ? paragraph(`Aceite de ${approval.by} · ${date(approval.date)}\n${approval.notes}`) : '') +
        (review ? `<details><summary>Resultado do checklist</summary>${checks.map(([key,label]) => paragraph(`${label} · ${review[key] || 'Pendente'}`)).join('')}${paragraph(review.notes)}</details>` : '') +
        feedback.map(x => paragraph(`${x.name} · ${x.by}\n${x.notes}`)).join(''),
        link(v.url,'Abrir prova') + (!approval ? btn('Checklist','review',v.id) + btn('Registrar ajustes','feedback',v.id) + (index === 0 ? btn('Registrar aprovação','approval',v.id) : '') : ''));
    }),'Registre uma versão para revisar a composição e os itens de produção.')}</div>`);
}

export function jobView(context, job) {
  const {get,all,projects} = context;
  const stageIndex = stages.indexOf(job.stage);
  const delivery = get(job.id+'-delivery');
  const project = projects.find(x => x.id === job.id);
  const parts = all('component').filter(x => x.jobId === job.id).sort((a,b) => (a.order ?? 9999) - (b.order ?? 9999));
  const finished = Boolean(delivery);
  return `<div class="op-strip">${btn('Voltar à fila','nav','queue')}</div>` +
    title(job.name,[get(job.clientId)?.name,get(job.eventId)?.name,job.product].filter(Boolean).join(' · '),finished ? '' : btn('Editar pedido','edit',job.id)) +
    `<ol class="op-stepper">${stages.map(s => `<li${job.stage === s ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>` +
    panel('Próximo passo',`<div class="op-meta">${chip(job.status)}${chip(job.priority)}${job.deadline ? chip(`Prazo ${date(job.deadline)}`) : ''}</div>
      ${paragraph(finished ? 'Entrega registrada.' : job.next || nextActions[stageIndex])}<div class="op-actions">
      ${!finished && job.status !== 'Arquivado' && stageIndex < stages.length-1 ? btn('Avançar para '+stages[stageIndex+1],'advance',job.id,true) : ''}
      ${job.stage === 'Entrega' && !finished ? btn('Registrar entrega','delivery',job.id,true) : ''}
      ${['Publicação','Entrega'].includes(job.stage) && !finished ? btn('Reabrir revisão','reopen',job.id) : ''}</div>`) +
    `<div class="op-grid two">${card('Pedido e briefing',chip(get(job.modelId)?.name),paragraph(job.request || 'Pedido a registrar.') + paragraph(job.brief || 'Briefing a completar.'),finished ? '' : btn('Editar briefing','job-part','brief'))}
    ${card('Proposta e pagamento',chip(job.payment),paragraph(job.proposal || 'Proposta a preparar.') +
      paragraph(`Preço vendido: ${currency(job.price)}\nCusto estimado: ${currency(job.cost)}\nMargem estimada: ${fmtMargin(job)}\nRecebido: ${currency(job.paid)}`) +
      paragraph(job.proposalAccepted ? 'Aceite: ' + job.proposalAccepted : '') + paragraph(job.paymentNote),
      btn('Editar pagamento','job-part','payment') + (!finished ? btn('Editar proposta','job-part','proposal') : ''))}</div>` +
    panel('Roteiro e produção',`<div class="op-actions">${finished ? '' : btn('Adicionar item','component',job.id)}</div><div class="op-section">${list(parts.map(c =>
      card(c.name,chip(c.category)+chip(c.state),paragraph(c.notes)+paragraph(get(c.assetId)?.name),link(c.url)+(finished ? '' : btn('Editar','edit',c.id)))),'Cadastre roteiros, cenas, artes, animações, elementos clicáveis e janelas interativas.')}</div>`) +
    versionView(context,job) +
    panel('Publicação e entrega',paragraph(project?.published ? 'Convite publicado no editor.' : 'Publicação manual pelo editor quando o formato exigir um link de convite.') +
      (project?.published ? `<div class="op-actions"><a class="op-btn" target="_blank" rel="noopener noreferrer" href="/c/${esc(job.id)}">Abrir convite publicado</a></div>` : '') +
      (delivery ? paragraph(`${delivery.name} · ${date(delivery.date)} · ${delivery.channel}`) + paragraph(delivery.notes) + link(delivery.url,'Abrir entrega') : ''));
}

export function modelsView({all,filters:f,filtersOpen}) {
  const models = all('model');
  const distinct = key => [...new Set(models.map(x => x[key]).filter(Boolean))].sort();
  const filtered = models.filter(m => ['category','style','customization'].every(k => !f[k] || m[k] === f[k]) &&
    (!f.days || (m.days != null && m.days <= Number(f.days))) &&
    (!f.from || ((m.priceMax ?? m.priceMin) != null && (m.priceMax ?? m.priceMin) >= Number(f.from))) &&
    (!f.to || (m.priceMin != null && m.priceMin <= Number(f.to))));
  return title('Catálogo de modelos','Organize os modelos de produção e encontre o ponto de partida de cada pedido.',btn('Novo modelo','new','model',true)) +
    filtersHtml([pick('Tipo de evento','category',distinct('category'),f),pick('Estilo','style',distinct('style'),f),
      pick('Personalização','customization',distinct('customization'),f),input('days','Prazo máximo em dias',f.days,'number'),
      input('from','Faixa a partir de (R$)',f.from,'number'),input('to','Faixa até (R$)',f.to,'number')],f,filtersOpen) +
    grid(filtered.map(m => `<article class="op-card"><div class="op-art">${freeLink(m.cover) ? `<img src="${freeLink(m.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</div>
      <h3>${esc(m.name)}</h3><div class="op-meta">${chip(m.state,m.state === 'Validado para reuso' ? 'success' : '')}${chip(m.category)}${chip(m.style)}${chip(m.customization)}</div>
      ${paragraph(`${m.days == null ? 'Prazo a definir' : m.days + ' dias'} · ${currency(m.priceMin)}${m.priceMax != null ? ' a ' + currency(m.priceMax) : ''}`)}
      ${paragraph(m.description)}<div class="op-actions">${btn(m.state === 'Validado para reuso' ? 'Criar variação' : 'Editar modelo','edit',m.id)}${btn('Usar em pedido','use-model',m.id)}</div></article>`),
      models.length ? 'Nenhum modelo corresponde aos filtros.' : 'Cadastre modelos com capa, prazo e faixa de preço.') +
    panel('Presets técnicos',`<p>Referências do motor do Lumévia para cadastrar como modelos. Prazo, preço e validação ficam a definir.</p>${grid(concepts.map(c =>
      `<article class="op-card"><div class="op-art ${c.tone}">${c.effect === 'wand' ? '<img src="/assets/wand.png" alt="" loading="lazy">' : ''}</div>
        <h3>${esc(c.name)}</h3><div class="op-meta">${chip('Protótipo')}${chip(c.style)}</div>${paragraph(c.detail)}
        <div class="op-actions">${btn('Criar modelo','concept',c.effect)}</div></article>`),'')}`);
}

export function packagesView() {
  const rows = [
    ['Convite estático','Arte digital personalizada em imagem.','A definir','A definir'],
    ...catalog.map(({name,price}) => [name,packageDetails[name][0],currency(price),
      packageDetails[name][1].startsWith('A partir') ? packageDetails[name][1] : 'R$ '+packageDetails[name][1]]),
  ];
  return title('Pacotes e serviços','Compare formatos para montar propostas. Os valores do dossiê são sugestões a validar.') +
    `<div class="op-panel op-scroll"><table class="op-table"><thead><tr><th>Pacote</th><th>Escopo</th><th>Lançamento proposto</th><th>Regular sugerido</th></tr></thead><tbody>${rows.map(row =>
      `<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

export function directoryView(view, {all,get,filters:f,filtersOpen}) {
  if (view === 'history') {
    const records = all('history').sort((a,b) => (b.at?.seconds ?? 0) - (a.at?.seconds ?? 0) || (b.at?.nanoseconds ?? 0) - (a.at?.nanoseconds ?? 0));
    return title('Histórico de alterações','Consulte a ação, a data e a conta responsável.') +
      list(records.map(r => card(r.targetName,chip(r.action)+chip(r.at?.toDate().toLocaleString('pt-BR')),paragraph(r.actor))), 'As alterações aparecerão aqui.');
  }
  if (view === 'people') return title('Clientes e eventos','Mantenha os dados de contato e os eventos vinculados aos pedidos.') +
    `<div class="op-grid two">${['client','event'].map((type,index) =>
      panel(index === 0 ? 'Clientes' : 'Eventos',`<div class="op-actions">${btn(index === 0 ? 'Novo cliente' : 'Novo evento','new',type,true)}</div><div class="op-section">${list(all(type).map(r =>
        card(r.name,chip(r.category)+chip(get(r.clientId)?.name),paragraph([r.phone,r.email,r.date && date(r.date),r.time,r.venue,r.address].filter(Boolean).join(' · '))+paragraph(r.notes),btn('Editar','edit',r.id))),
      index === 0 ? 'Nenhum cliente cadastrado.' : 'Nenhum evento cadastrado.')}</div>`)).join('')}</div>`;
  if (view === 'assets') return title('Biblioteca','Encontre referências, imagens, vídeos, trilhas, personagens e componentes interativos.',btn('Novo ativo','new','asset',true)) +
    filtersHtml([pick('Tipo de ativo','category',mediaTypes,f)],f,filtersOpen) +
    grid(all('asset').filter(r => !f.category || r.category === f.category).map(r => card(r.name,chip(r.category)+chip(r.clearance),paragraph(r.notes)+paragraph(r.evidence),link(r.url)+btn('Editar','edit',r.id))),
      'Nenhum ativo nesta seleção. Cadastre links de arquivos autorizados.');
  if (view === 'decisions') return title('Decisões aprovadas','Consulte decisões com data, contexto e responsável pelo aceite.',btn('Registrar decisão','new','decision',true)) +
    list(all('decision').map(r => card(r.name,chip(date(r.date))+chip(r.by)+chip(get(r.jobId)?.name),paragraph(r.notes))), 'Nenhuma decisão registrada.');
  return title('Leads e anúncios','Acompanhe contatos comerciais e valide os exemplos antes de divulgar.') +
    `<div class="op-grid two">${panel('Leads',`<div class="op-actions">${btn('Novo lead','new','lead',true)}</div><div class="op-section">${list(all('lead').map(r =>
      card(r.name,chip(r.state)+chip(r.channel),paragraph(r.next)+paragraph(r.followup ? 'Retorno em '+date(r.followup) : '')+paragraph(r.notes),btn('Editar','edit',r.id)+btn(r.jobId ? 'Abrir pedido' : 'Transformar em pedido','convert',r.id))), 'Nenhum lead registrado.')}</div>`)}
    ${panel('Oportunidades de anúncio',`<div class="op-actions">${btn('Nova oportunidade','new','opportunity',true)}</div><div class="op-section">${list(all('opportunity').map(r => {
      const ex = get(r.exampleId);
      return card(r.name,chip(ex && ex.clearance !== 'Autorizado no escopo registrado' && r.state === 'Aprovada internamente' ? 'Autorização a revalidar' : r.state)+chip(r.channel)+chip(ex ? ex.clearance : 'Sem exemplo',ex?.clearance === 'Autorizado no escopo registrado' ? 'success' : 'attention'),
        paragraph([ex?.name,r.product,r.budget == null ? '' : currency(r.budget)].filter(Boolean).join(' · '))+paragraph(r.next)+paragraph(r.notes),btn('Editar','edit',r.id));
    }), 'Nenhuma oportunidade registrada.')}</div>`)}</div>` +
    panel('Exemplos de divulgação',`<div class="op-actions">${btn('Novo exemplo','new','example')}</div><div class="op-section">${grid(all('example').map(r =>
      card(r.name,chip(r.clearance,r.clearance === 'Autorizado no escopo registrado' ? 'success' : 'attention'),
        paragraph(r.channel)+paragraph(r.evidence)+paragraph(r.notes),link(r.url,'Abrir referência interna')+btn('Revisar autorização','edit',r.id))),'')}</div>`);
}

export function fieldsFor(type, data, context, only) {
  const fields = definitions[type][1];
  const field = ([key,label,kind]) => {
    const val = data[key] ?? '';
    if (Array.isArray(kind) || definitions[kind]) {
      const choices = Array.isArray(kind) ? kind : listOptions(context.all(kind).filter(r =>
        kind !== 'event' || !data.clientId || !r.clientId || r.clientId === data.clientId || r.id === data.eventId));
      return `<label class="op-field">${label}<select name="${key}">${options(choices,val)}</select></label>`;
    }
    const required = kind?.includes('required') ? ' required' : '';
    if (kind?.startsWith('area')) return `<label class="op-field full">${label}<textarea name="${key}" maxlength="4000"${required}>${esc(val)}</textarea></label>`;
    const fieldType = ['number','money'].includes(kind) ? 'number' : ['required',undefined].includes(kind) ? 'text' : kind?.replace('-required','');
    const constraints = fieldType === 'number' ? ` min="0" step="${kind === 'money' ? '.01' : '1'}" max="999999999"` : ` maxlength="${kind === 'url' ? '2000' : '180'}"`;
    return `<label class="op-field">${label}<input name="${key}" type="${fieldType}" value="${esc(val)}"${required}${constraints}></label>`;
  };
  return only ? fields.filter(([key]) => only.includes(key)).map(field).join('') : formSections[type] ?
    formSections[type].map(([heading,keys]) => `<fieldset><legend>${heading}</legend>${fields.filter(([key]) => keys.includes(key)).map(field).join('')}</fieldset>`).join('') :
    fields.map(field).join('');
}
