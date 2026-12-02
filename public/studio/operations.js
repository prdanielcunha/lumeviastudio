import{stages,products,checklist,opsFields,finances,summary,toMoney,templateFrom,projectFromTemplate}from'/operations-model.js';import{newId}from'/model.js';import{addVoiceControl}from'/voice-input.js';import{tools as avTools,imageTools,productionFields,imagePrompt,videoPrompt,productionPackage,reviewPoints}from'/audiovisual.js';
const $=s=>document.querySelector(s),today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),msg=s=>$('#global-status').textContent=s,gate=s=>$('#gate-message').textContent=s;
let api=null,ctx=null,adapter=null,projects=[],contacts=[],templates=[],active=null,busy=false,demo=false,authEpoch=0;
const selected=()=>projects.find(p=>p.id===active),node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e},btn=(text,fn)=>{const b=node('button',text,'button outline');b.type='button';b.onclick=fn;return b};
const option=(s,value,label)=>{const o=node('option',label||value);o.value=value;s.append(o)};
for(const s of stages){option($('#filter'),s);option($('#project-form').elements.status,s)}for(const p of products)option($('#project-form').elements.product,p);
function seed(name='Novo projeto'){return {id:newId(),name,product:'Cinema Experience',price:179.9,status:'Rascunho',payment:'Pendente',published:false,expires:new Date(Date.now()+30*86400000).toISOString().slice(0,10),operations:opsFields({})}}
function localAdapter(){const key='lumevia.ops.demo.v1';let d;try{d=JSON.parse(localStorage.getItem(key))}catch{}if(!d||!Array.isArray(d.projects))d={projects:[{...seed('Miguel — exemplo fictício'),operations:opsFields({operations:{theme:'Floresta encantada',occasion:'Aniversário infantil',scenes:[{id:newId(),title:'Entrada no mundo mágico',seconds:8}]}})}],contacts:[],templates:[]};return {async list(c){return structuredClone(d[c])},async put(c,p){const i=d[c].findIndex(x=>x.id===p.id);if(i<0)d[c].push(p);else d[c][i]={...d[c][i],...p};localStorage.setItem(key,JSON.stringify(d));return structuredClone(d[c][i<0?d[c].length-1:i])}}}
function cloudAdapter(){return {async list(c){const snap=await api.getDocs(api.collection(ctx.db,c));return snap.docs.map(d=>({...d.data(),id:d.id}))},async put(c,p){await api.setDoc(api.doc(ctx.db,c,p.id),p,{merge:true});return p}}}
async function load(){const a=adapter;const all=await Promise.all(['projects','contacts','templates'].map(c=>a.list(c)));if(a!==adapter)return;[projects,contacts,templates]=all;const requested=new URLSearchParams(location.search).get('project');active=projects.some(p=>p.id===active)?active:projects.some(p=>p.id===requested)?requested:projects[0]?.id||null;render()}
async function start(a,isDemo){adapter=a;demo=isDemo;$('#gate').hidden=true;$('#workspace').hidden=false;$('#logout').hidden=false;$('#mode').textContent=demo?'Demonstração local · use apenas informações fictícias · não publica convites':'Ambiente autorizado · dados internos da equipe';try{await load()}catch(e){msg('Não foi possível carregar: '+e.message)}}
function reset(){adapter=null;projects=[];contacts=[];templates=[];active=null;$('#workspace').hidden=true;$('#gate').hidden=false;$('#logout').hidden=true;$('#project-list').replaceChildren();$('#contacts').replaceChildren();$('#templates').replaceChildren();$('#detail').hidden=true}
function action(fn){return async e=>{e?.preventDefault();if(busy||!adapter)return;busy=true;try{await fn()}catch(e){msg('Não foi possível concluir: '+e.message)}finally{busy=false}}}
async function save(p,patch){const next={...p,...patch};const a=adapter;const result=await a.put('projects',{id:p.id,...patch});if(a!==adapter)return;const i=projects.findIndex(q=>q.id===p.id);if(i<0)projects.push({...next,...result});else projects[i]={...next,...result};active=p.id;render();msg('Alterações salvas.')}
function requireProject(){const p=selected();if(!p)throw Error('Selecione um projeto.');return p}
const operationPatch=(p,o)=>({operations:o,payment:finances({...p,operations:o}).status});
function metric(title,value){const c=node('div',undefined,'ops-metric');c.append(node('span',title),node('strong',String(value)));return c}
function renderMetrics(){const s=summary(projects,today());$('#metrics').replaceChildren(metric('Projetos ativos',s.projects),metric('Em produção / revisão',s.production),metric('Atrasados',s.late),metric('Recebido (registro)',toMoney(s.received)),metric('Saldo a receber',toMoney(s.balance)))}
function renderList(){const query=$('#search').value.trim().toLocaleLowerCase('pt-BR'),filter=$('#filter').value;const list=projects.filter(p=>(!filter||p.status===filter)&&[p.projectTitle,p.name,p.client,opsFields(p).theme,contacts.find(c=>c.id===opsFields(p).contactId)?.name].join(' ').toLocaleLowerCase('pt-BR').includes(query));$('#project-list').replaceChildren();for(const p of list){const b=node('button',p.projectTitle||p.name,'project'+(p.id===active?' active':''));b.append(node('small',p.status+' · '+(opsFields(p).due||'Sem prazo')));b.onclick=()=>{if(busy)return;active=p.id;render()};$('#project-list').append(b)}if(!list.length)$('#project-list').append(node('p','Nenhum projeto encontrado.'))}
function renderDetail(){const p=selected();$('#detail').hidden=!p;$('#empty-project').hidden=!!p;if(!p)return;const o=opsFields(p),form=$('#project-form');$('#project-title').textContent=p.projectTitle||p.name;const cf=$('#continuity-form');for(const[k,v]of Object.entries(o.production))cf.elements.namedItem(k).value=v;$('#av-assets').hidden=demo;$('#av-assets').href='/studio/customer-orders.html?project='+encodeURIComponent(p.id);$('#av-duration').textContent=o.scenes.length+' cenas · '+o.scenes.reduce((n,s)=>n+s.seconds,0)+' s planejados';$('#editor-link').href=demo?'/local-studio/':'/studio/?project='+encodeURIComponent(p.id);$('#editor-link').textContent=demo?'Editor local independente ↗':'Abrir editor ↗';const selector=form.elements.contactId;selector.replaceChildren();option(selector,'','Sem vínculo');for(const c of contacts)option(selector,c.id,c.name);form.reset();for(const[k,v]of Object.entries({...p,...o}))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v??'';form.elements.name.value=p.projectTitle||p.name||'';$('#checks').replaceChildren();for(const[k,label]of checklist){const l=node('label',undefined,'ops-check'),c=node('input');c.type='checkbox';c.checked=o.checks[k];c.dataset.check=k;l.append(c,node('span',label));$('#checks').append(l)}$('#revision-count').textContent=o.revisions.length+' / '+o.revisionLimit+' revisões previstas';$('#revisions').replaceChildren(...o.revisions.map(r=>{const c=node('div',undefined,'ops-item');c.append(node('strong',r.date||'Sem data'),node('p',r.note));return c}));const f=finances(p);$('#finance-summary').replaceChildren(metric('Contratado',toMoney(f.total)),metric('Recebido',toMoney(f.paid)),metric(f.overpaid?'Excedente':'Saldo',toMoney(f.overpaid||f.balance)));$('#receipt-form').elements.date.value=today();$('#receipts').replaceChildren(...o.receipts.map(r=>{const c=node('div',undefined,'ops-item');c.append(node('strong',toMoney(r.cents)+' · '+r.method),node('p',[r.date,r.note].filter(Boolean).join(' · ')),btn('Excluir registro incorreto',action(async()=>{if(!confirm('Remover este registro interno? Isso não estorna valores.'))return;const now=requireProject(),op=opsFields(now);op.receipts=op.receipts.filter(x=>x.id!==r.id);await save(now,operationPatch(now,op))})));return c}));renderScenes(p,o)}
function sceneField(name, label, value, options) {
  const wrapper = node('label', label);
  const input = node(options.values ? 'select' : options.multiline ? 'textarea' : 'input');
  input.name = name;
  if (options.values) {
    for (const [key, title] of options.values) option(input, key, title);
  } else if (options.number) {
    input.type = 'number';
    input.min = 1;
    input.max = options.max;
    input.required = true;
  } else {
    input.maxLength = options.max;
    if (options.multiline) input.rows = 2;
  }
  input.value = value ?? '';
  wrapper.append(input);
  return wrapper;
}

function choiceCards(name, legend, profiles, selected) {
  const group = node('fieldset', undefined, 'av-choice');
  group.append(node('legend', legend));
  const grid = node('div', undefined, 'av-choice-grid');
  for (const [key, profile] of Object.entries(profiles)) {
    const card = node('label', undefined, 'av-card');
    const radio = node('input');
    radio.type = 'radio';
    radio.name = name;
    radio.value = key;
    radio.checked = key === selected;
    const content = node('span', undefined, 'av-card-content');
    content.append(node('strong', profile.name), node('small', profile.focus));
    card.append(radio, content);
    grid.append(card);
  }
  group.append(grid);
  return group;
}

function toolLink(label, href, className = 'button outline') {
  const link = node('a', label, className);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

async function copyPrompt(out, status) {
  if (!out.value) return;
  try {
    await navigator.clipboard.writeText(out.value);
    status.textContent = 'Copiado.';
  } catch {
    out.focus();
    out.select();
    status.textContent = 'Texto selecionado. Use Copiar no seu dispositivo.';
  }
}

function promptPanel(mode, profiles, selection) {
  const label = mode === 'imageTool' ? 'imagem' : 'vídeo';
  const section = node('section', undefined, 'av-panel');
  const guide = node('p', undefined, 'av-guide');
  const warning = node('p', undefined, 'av-warning');
  const status = node('p', undefined, 'av-copy-status');
  status.setAttribute('role', 'status');

  const out = node('textarea');
  out.rows = 6;
  out.readOnly = true;
  out.setAttribute('aria-label', 'Prompt de ' + label);
  const copy = btn('Copiar prompt de ' + label, () => copyPrompt(out, status));
  const open = toolLink('Abrir gerador', '#');
  const docs = toolLink('Guia da ferramenta', '#', 'av-docs');
  const actions = node('div', undefined, 'av-actions');
  actions.append(copy, open, docs);

  section.append(
    node('h4', mode === 'imageTool' ? 'Imagem inicial' : 'Vídeo da cena'),
    choiceCards(mode, 'IA de ' + label, profiles, selection),
    guide, warning, out, actions, status
  );

  function update(profile, result) {
    if (out.value !== result.text) status.textContent = '';
    out.value = result.text;
    out.placeholder = result.overflow ? 'Divida ou simplifique a cena para liberar o prompt.' : '';
    copy.disabled = !result.text || result.ready === false;
    guide.textContent = [profile.name, profile.help, result.limit && result.count + '/' + result.limit + ' caracteres.', ...result.notes].filter(Boolean).join(' ');
    warning.textContent = result.warnings.join(' ');
    warning.hidden = !warning.textContent;
    open.hidden = !profile.url || profile.url === profile.source;
    if (!open.hidden) open.href = profile.url;
    docs.hidden = !profile.source;
    if (!docs.hidden) docs.href = profile.source;
  }
  return { section, update };
}

function mediaLink(project, scene, label) {
  const link = node('a', label, 'button outline');
  const query = new URLSearchParams({ project: project.id, scene: scene.id });
  link.href = '/studio/scene-media.html?' + query;
  return link;
}

function renderScenes(p, o) {
  const root = $('#scene-list');
  root.replaceChildren();
  for (const [i, scene] of o.scenes.entries()) {
    const previous = o.scenes[i - 1];
    const card = node('article', undefined, 'ops-item');
    const form = node('form');
    const sceneFields = [
      ['title', 'Título', { max: 160 }],
      ['seconds', 'Duração (segundos)', { number: true, max: 60 }],
      ['visual', 'Direção visual', { multiline: true, max: 4000 }],
      ['speech', 'Fala / narração', { multiline: true, max: 1000 }],
      ['speaker', 'Quem fala (opcional)', { max: 100 }],
      ['camera', 'Câmera e movimento', { max: 300 }],
      ['status', 'Etapa', { values: ['Planejada', 'Gerada', 'Revisar', 'Aprovada'].map(s => [s, s]) }]
    ];
    for (const [name, label, options] of sceneFields) {
      const wrapper = sceneField(name, label, scene[name], options);
      form.append(wrapper);
      if (name === 'visual' || name === 'speech') addVoiceControl(wrapper.querySelector('textarea'), wrapper);
    }

    const advanced = node('details', undefined, 'editor-section');
    advanced.append(
      node('summary', 'Áudio e continuidade'),
      choiceCards('connection', 'Ligação com a cena anterior', {
        new: { name: 'Novo plano', focus: 'Mantém referências do projeto' },
        previous: { name: 'Continuação direta', focus: 'Começa no último quadro anterior' }
      }, scene.connection),
      sceneField('audioMode', 'Áudio', scene.audioMode, { values: [
        ['auto', 'Conforme roteiro'], ['silent', 'Silêncio absoluto'], ['speech', 'Fala exata'],
        ['music-later', 'Trilha na edição'], ['voice-later', 'Voz na edição']
      ] }),
      sceneField('initialComposition', 'Composição e pose do quadro inicial', scene.initialComposition, { multiline: true, max: 800 }),
      sceneField('referenceNote', 'Imagem inicial e função das referências', scene.referenceNote, { multiline: true, max: 500 }),
      sceneField('endFrame', 'Estado no último quadro', scene.endFrame, { multiline: true, max: 500 }),
      sceneField('changes', 'Mudanças autorizadas nesta cena', scene.changes, { multiline: true, max: 800 }),
      sceneField('variant', 'Versão escolhida', scene.variant, { multiline: true, max: 120 })
    );

    const priorLink = !demo && previous ? mediaLink(p, previous, 'Arquivos da cena anterior') : null;
    if (priorLink) advanced.append(priorLink);
    form.append(advanced);

    const prompts = node('details', undefined, 'editor-section av-prompts');
    prompts.append(node('summary', 'Preparar imagem e vídeo'));
    prompts.open = true;
    const image = promptPanel('imageTool', imageTools, scene.imageTool);
    const video = promptPanel('tool', { auto: { name: 'Automática', focus: 'Sugestão para a cena' }, ...avTools }, scene.tool);
    const promptGrid = node('div', undefined, 'av-panel-grid');
    promptGrid.append(image.section, video.section);
    prompts.append(promptGrid);

    const voice = node('div', undefined, 'av-panel');
    const voiceText = node('textarea');
    voiceText.rows = 2;
    voiceText.readOnly = true;
    voiceText.setAttribute('aria-label', 'Texto da voz na edição');
    const voiceStatus = node('p', undefined, 'av-copy-status');
    voiceStatus.setAttribute('role', 'status');
    voice.append(node('h4', 'Voz na edição'), voiceText, btn('Copiar fala para edição', () => copyPrompt(voiceText, voiceStatus)), voiceStatus);
    prompts.append(voice);
    form.append(prompts);

    const review = node('details', undefined, 'editor-section');
    const list = node('ul', undefined, 'av-review');
    list.append(...reviewPoints.map(point => node('li', point)));
    review.append(node('summary', 'Conferir continuidade antes de aprovar'), list);
    form.append(review);

    function currentScene() {
      const draft = Object.fromEntries(new FormData(form));
      return { ...scene, ...draft, seconds: Number(draft.seconds) };
    }

    function refresh() {
      const current = currentScene();
      const result = videoPrompt(p, current, previous);
      image.update(imageTools[current.imageTool], {
        text: imagePrompt(p, current, previous),
        warnings: [],
        notes: result.continuity
      });
      video.update(avTools[result.tool], result);
      if (priorLink) priorLink.hidden = current.connection !== 'previous';
      voice.hidden = current.audioMode !== 'voice-later' || !current.speech.trim();
      if (voiceText.value !== current.speech) voiceStatus.textContent = '';
      voiceText.value = current.speech;
    }

    form.addEventListener('input', refresh);
    const submit = node('button', 'Salvar cena', 'button outline');
    const del = btn('Remover cena', action(async () => {
      if (!confirm('Remover esta cena?')) return;
      const now = requireProject(), op = opsFields(now);
      op.scenes = op.scenes.filter(s => s.id !== scene.id);
      await save(now, operationPatch(now, op));
    }));
    const actions = node('div', undefined, 'av-actions');
    actions.append(submit);
    if (!demo) actions.append(mediaLink(p, scene, 'Arquivos desta cena'));
    actions.append(del);
    form.append(actions);
    form.onsubmit = action(async () => {
      const now = requireProject(), op = opsFields(now);
      const updated = currentScene();
      op.scenes = op.scenes.map(s => s.id === scene.id ? updated : s);
      await save(now, operationPatch(now, opsFields({ operations: op })));
    });
    card.append(node('strong', 'Cena ' + (i + 1)), form);
    root.append(card);
    refresh();
  }
}
function renderContacts(){const root=$('#contacts');root.replaceChildren();for(const c of contacts){const row=node('div',undefined,'ops-item');row.append(node('strong',c.name+' · '+c.type),node('p',c.channel||''),node('p',c.note||''),btn('Editar',()=>{for(const[k,v]of Object.entries(c))if($('#contact-form').elements.namedItem(k))$('#contact-form').elements.namedItem(k).value=v}));root.append(row)}}
function renderTemplates(){const root=$('#templates');root.replaceChildren();for(const t of templates){const row=node('div',undefined,'ops-item');row.append(node('strong',t.name),node('p',t.product+' · '+(t.sceneBlueprint?.length||0)+' cenas'),btn('Criar projeto com modelo',action(async()=>{const p=projectFromTemplate(t,newId());await save(p,p);tab('projects')})));root.append(row)}if(!templates.length)root.append(node('p','Salve um modelo a partir de um projeto.'))}
function render(){renderMetrics();renderList();renderDetail();renderContacts();renderTemplates()}
function tab(name){for(const b of document.querySelectorAll('[data-tab]'))b.classList.toggle('active',b.dataset.tab===name);for(const n of ['projects','contacts','templates'])$('#view-'+n).hidden=n!==name}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
addVoiceControl($('#project-form [name=brief]'),$('#project-form [name=brief]').parentElement);$('#search').oninput=renderList;$('#filter').onchange=renderList;$('#create-project').onclick=action(async()=>{const p=seed();await save(p,p);tab('projects')});
$('#project-form').onsubmit=action(async()=>{const p=requireProject(),f=Object.fromEntries(new FormData($('#project-form')));if(p.published&&f.status==='Arquivado')throw Error('Retire o convite do ar pelo editor antes de arquivar.');const o=opsFields({operations:{...opsFields(p),...f}}),price=Number(f.price);if(!Number.isFinite(price)||price<0||price>100000)throw Error('Valor inválido.');const contact=contacts.find(c=>c.id===o.contactId);await save(p,{projectTitle:f.name.trim(),name:p.name||f.name.trim(),client:contact?.name||'',product:f.product,status:f.status,price,operations:o,payment:finances({...p,price,operations:o}).status})});
$('#continuity-form').onsubmit=action(async()=>{const p=requireProject(),o=opsFields(p);o.production=productionFields(Object.fromEntries(new FormData($('#continuity-form'))));await save(p,operationPatch(p,o));msg('Referências fixas salvas.')});$('#av-export').onclick=action(async()=>{const p=requireProject(),o=opsFields(p);if(!o.scenes.length)throw Error('Adicione pelo menos uma cena.');if(!confirm('Exportar somente a direção criativa e os prompts salvos? Revise antes de compartilhar.'))return;download('lumevia-pacote-audiovisual.json',JSON.stringify(productionPackage(p,o.scenes),null,2),'application/json');msg('Pacote audiovisual exportado.')});$('#add-scene').onclick=action(async()=>{const p=requireProject(),o=opsFields(p);if(o.scenes.length>=60)throw Error('Limite de 60 cenas.');o.scenes.push({id:newId(),title:'Nova cena',seconds:8,visual:'',speech:'',camera:'',status:'Planejada'});await save(p,operationPatch(p,o))});
$('#save-checks').onclick=action(async()=>{const p=requireProject(),o=opsFields(p);for(const c of document.querySelectorAll('[data-check]'))o.checks[c.dataset.check]=c.checked;await save(p,operationPatch(p,o))});
$('#revision-form').onsubmit=action(async()=>{const p=requireProject(),o=opsFields(p),note=$('#revision-form').elements.note.value.trim();if(o.revisions.length>=100)throw Error('Limite de registros alcançado.');if(o.revisions.length>=o.revisionLimit&&!confirm('O limite de revisões previsto foi atingido. Registrar mesmo assim?'))return;o.revisions.push({id:newId(),date:today(),note});await save(p,operationPatch(p,o));$('#revision-form').reset()});
$('#receipt-form').onsubmit=action(async()=>{const p=requireProject(),o=opsFields(p),f=Object.fromEntries(new FormData($('#receipt-form'))),cents=Math.round(Number(f.amount)*100);if(!Number.isInteger(cents)||cents<1||cents>10000000||!f.date)throw Error('Valor ou data inválidos.');if(o.receipts.length>=100)throw Error('Limite de registros alcançado.');o.receipts.push({id:newId(),date:f.date,cents,method:f.method,note:f.note.trim()});await save(p,operationPatch(p,o));$('#receipt-form').reset();$('#receipt-form').elements.date.value=today()});
$('#contact-form').onsubmit=action(async()=>{const f=Object.fromEntries(new FormData($('#contact-form'))),c={...f,id:f.id||newId(),name:f.name.trim()};if(!c.name)throw Error('Informe o nome.');await adapter.put('contacts',c);contacts=await adapter.list('contacts');$('#contact-form').reset();$('#contact-form').elements.id.value='';render();msg('Contato salvo.')});$('#clear-contact').onclick=()=>{$('#contact-form').reset();$('#contact-form').elements.id.value=''};
$('#save-template').onclick=action(async()=>{const p=requireProject(),name=prompt('Nome do modelo',p.product+' — estrutura');if(!name?.trim())return;await adapter.put('templates',templateFrom(p,newId(),name));templates=await adapter.list('templates');renderTemplates();msg('Modelo salvo sem dados pessoais.')});
function download(name,data,type){const a=node('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('#export-project').onclick=action(async()=>{const p=requireProject();download('lumevia-producao-'+p.id+'.json',JSON.stringify({project:p,production:productionPackage(p,opsFields(p).scenes)},null,2),'application/json');msg('Ficha interna exportada. Não compartilhe dados privados.')});
$('#demo').onclick=()=>{authEpoch++;start(localAdapter(),true)};$('#logout').onclick=async()=>{authEpoch++;const wasDemo=demo;reset();demo=false;if(!wasDemo&&ctx)await api.signOut(ctx.auth);gate('Sessão encerrada.')};
try{const {accessFor,accessMessage}=await import('/studio/access.js');api=await import('/cloud.js');ctx=await api.connect();$('#login').disabled=false;gate('Entre com uma conta autorizada.');$('#login').onclick=async()=>{try{await api.signInWithPopup(ctx.auth,new api.GoogleAuthProvider())}catch(e){if(e.code==='auth/popup-blocked')await api.signInWithRedirect(ctx.auth,new api.GoogleAuthProvider());else gate(e.message)}};api.getRedirectResult(ctx.auth).catch(e=>gate(e.message));api.onAuthStateChanged(ctx.auth,async user=>{if(demo)return;const token=++authEpoch;reset();if(!user)return;try{const d=await accessFor(ctx,user);if(token!==authEpoch)return;if(d.allowed)await start(cloudAdapter(),false);else{gate(accessMessage(ctx,user));$('#logout').hidden=false}}catch(e){gate(e.message);$('#logout').hidden=false}})}catch{if(!demo)gate('Firebase ainda não configurado. A demonstração local está disponível.')}
