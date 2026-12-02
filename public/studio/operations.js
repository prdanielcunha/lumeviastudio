import {newId} from '../model.js';
import {checks, concepts, exampleDavi, requiredChecks, snapshotOf, stages, transitionError, validateExample} from './operation-model.js';
import {operationsStore} from './operation-store.js';
import {definitions, formSections} from './operation-fields.js';
import {btn, directoryView, esc, fieldsFor, jobView, modelsView, navItems, packagesView, queueView, title} from './operation-view.js';

const defaults = {
  job:{stage:'Pedido',priority:'Normal',status:'Ativo',payment:'Pendente'},
  model:{state:'Em preparação'},
  asset:{clearance:'Pendente de validação'},
  example:{clearance:'Pendente de validação'},
  component:{state:'A fazer'},
  lead:{state:'Novo'},
  opportunity:{state:'Ideia'},
};
const success = 'Registro salvo.';

export function mountOperations(root, {db, user, getProjects, openComposition, ensureComposition}) {
  let index = new Map([[exampleDavi.id,exampleDavi]]);
  let view = 'queue', jobId = '', formState = null, notice = '', loading = true, loadError = '';
  let filters = {}, filtersOpen = false, busy = false;
  const all = kind => [...index.values()].filter(item => item.type === kind).sort((a,b) => a.name?.localeCompare(b.name,'pt-BR') ?? 0);
  const get = id => index.get(id);
  const listeners = new AbortController();
  const dialog = root.querySelector('dialog');
  const main = root.querySelector('.op-main');
  const rail = root.querySelector('.op-rail');
  const message = root.querySelector('.op-message');
  const store = operationsStore(db, user, records => {
    index = new Map([[exampleDavi.id,exampleDavi], ...records.map(record => [record.id,record])]);
    loading = false;
    loadError = '';
    render();
  }, () => {
    loading = false;
    loadError = 'Não foi possível carregar a operação comercial. Verifique a conexão e as regras do Firebase.';
    render();
  });

  function context() { return {get,all,projects:getProjects(),filters,filtersOpen}; }
  function render() {
    const focused = main.contains(document.activeElement) ? document.activeElement : null;
    const field = focused?.closest('.op-filters') ? focused.name : '';
    const button = focused?.dataset.act ? {...focused.dataset} : null;
    const selection = field === 'search' ? focused.selectionStart : null;
    rail.innerHTML = navItems.map(([key,label]) => `<button type="button" data-act="nav" data-id="${key}"${(key === view || (view === 'job' && key === 'queue')) ? ' aria-current="page"' : ''}>${label}</button>`).join('');
    message.textContent = notice;
    const ctx = context();
    if (loading || loadError) {
      main.innerHTML = title('Operação do estúdio', loadError || 'Carregando os registros da equipe…');
    } else if (view === 'queue') main.innerHTML = queueView(ctx);
    else if (view === 'job' && get(jobId)) main.innerHTML = jobView(ctx,get(jobId));
    else if (view === 'models') main.innerHTML = modelsView(ctx);
    else if (view === 'packages') main.innerHTML = packagesView();
    else main.innerHTML = directoryView(view,ctx);
    if (field) {
      const control = main.querySelector(`.op-filters [name="${field}"]`);
      control?.focus({preventScroll:true});
      if (selection != null) control?.setSelectionRange(selection,selection);
    } else if (button) {
      [...main.querySelectorAll('[data-act]')].find(el => el.dataset.act === button.act && el.dataset.id === button.id)?.focus({preventScroll:true});
    }
  }

  function show(next, id = '') {
    view = next;
    jobId = id;
    filters = {};
    filtersOpen = false;
    notice = '';
    render();
    main.querySelector('h1')?.setAttribute('tabindex','-1');
    main.querySelector('h1')?.focus({preventScroll:true});
    root.scrollIntoView({block:'start'});
  }

  const draft = (type, fields = {}) => ({id:newId(),type,...defaults[type],...fields});
  const create = (type, fields) => edit(draft(type,fields));
  function edit(record, only, heading) {
    if (!record) return;
    formState = record;
    const label = definitions[record.type][0];
    dialog.innerHTML = `<form><div class="op-dialog-head"><h2 id="op-dialog-title">${esc(heading || label)}</h2>
      ${btn('Fechar','close')}</div><div class="op-fields">${fieldsFor(record.type,record,context(),only)}</div>
      <div class="op-dialog-foot"><span role="status"></span><button class="op-btn primary" type="submit">Salvar</button></div></form>`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('form').onsubmit = submit;
    if (record.type === 'job') {
      const client = dialog.querySelector('[name=clientId]');
      const event = dialog.querySelector('[name=eventId]');
      client?.addEventListener('change', () => {
        for (const option of event.options) {
          const linked = get(option.value);
          option.disabled = Boolean(client.value && linked?.clientId && linked.clientId !== client.value);
          option.hidden = option.disabled;
        }
        if (event.selectedOptions[0]?.disabled) event.value = '';
      });
      // Populate all events for switching the client within the same edit.
      if (event) {
        for (const item of all('event')) {
          if (![...event.options].some(option => option.value === item.id)) event.add(new Option(item.name,item.id));
        }
        client.dispatchEvent(new Event('change'));
      }
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !formState) return;
    busy = true;
    const form = event.currentTarget;
    const saveButton = form.querySelector('[type=submit]');
    saveButton.disabled = true;
    const record = {...formState};
    const fields = new Map(definitions[record.type][1].map(([key,,kind]) => [key,kind]));
    try {
      for (const [key,value] of new FormData(form)) {
        const kind = fields.get(key);
        const text = value.trim();
        if (typeof kind === 'string' && kind.includes('required') && !text) throw Error('Preencha os campos obrigatórios.');
        if (kind === 'url' && text) {
          const url = new URL(text);
          if (url.protocol !== 'https:' || url.username || url.password) throw Error('Informe um link HTTPS válido.');
        }
        record[key] = ['number','money'].includes(kind) ? text === '' ? null : Number(text) : text;
      }
      if (record.type === 'example' || record.type === 'asset') validateExample({...record,channel:record.type === 'asset' ? record.evidence : record.channel});
      if (record.type === 'asset') {
        if (record.lockedUrl != null && record.url !== record.lockedUrl) throw Error('Cadastre outro ativo para guardar uma nova versão do arquivo aprovado.');
        if (record.clearance === 'Autorizado no escopo registrado') {
          if (!record.url) throw Error('Informe o link do arquivo antes de aprovar o ativo.');
          record.lockedUrl = record.url;
        }
      }
      if (record.type === 'model') {
        if (record.priceMin != null && record.priceMax != null && record.priceMax < record.priceMin) throw Error('O preço máximo deve ser maior ou igual ao inicial.');
        if (record.state === 'Validado para reuso' && !record.evidence) throw Error('Registre a evidência da validação do modelo.');
      }
      if (record.type === 'job') {
        const linked = get(record.eventId);
        if (linked?.clientId && record.clientId && record.clientId !== linked.clientId) throw Error('O evento informado pertence a outro cliente.');
      }
      if (record.type === 'job' && record.versionId &&
        record.product !== formState.product && !['Produção','Revisão'].includes(record.stage)) {
        throw Error('Reabra a revisão para mudar o produto e registrar uma nova versão.');
      }
      const guardIds = [];
      let validate, updateParent, action;
      if (record.type === 'job' && record.leadId && !record.revision) {
        guardIds.push(record.leadId);
        validate = ([lead]) => {
          if (lead?.type !== 'lead' || lead.jobId) throw Error('Este lead já está vinculado a um pedido.');
        };
        updateParent = () => ({jobId:record.id});
        action = 'Pedido criado a partir de lead';
      } else if (record.type === 'version') {
        guardIds.push(record.jobId);
        validate = ([job]) => {
          if (!job || job.stage !== 'Produção' && job.stage !== 'Revisão') throw Error('A versão exige um trabalho em produção ou revisão.');
          if (!job.product || job.product !== record.composition.product) throw Error('Selecione o mesmo produto no pedido e no editor antes de registrar a versão.');
          record.sequence = (job.versionCount ?? 0) + 1;
        };
        updateParent = job => ({versionCount:(job.versionCount ?? 0) + 1,versionId:record.id});
        action = 'Versão registrada';
      } else if (record.type === 'review' || record.type === 'feedback') {
        guardIds.push(record.versionId+'-approval');
        validate = ([approval]) => { if (approval) throw Error('A versão já foi aprovada. Registre uma nova versão para alterações.'); };
        action = record.type === 'review' ? 'Checklist registrado' : 'Ajustes solicitados';
      } else if (record.type === 'approval') {
        guardIds.push(record.jobId, record.versionId+'-review');
        validate = ([job,review]) => {
          if (job?.versionId !== record.versionId || job.stage !== 'Revisão') throw Error('Aprove a versão atual durante a etapa de revisão.');
          if (!checks.every(([key]) => (requiredChecks.has(key) ? review?.[key] === 'Aprovado' : ['Aprovado','Não se aplica'].includes(review?.[key])))) throw Error('Conclua o checklist sem falhas antes da aprovação.');
          if (checks.some(([key]) => review[key] === 'Não se aplica') && !review.notes?.trim()) throw Error('Justifique os itens não aplicáveis no checklist.');
        };
        action = 'Versão aprovada';
      } else if (record.type === 'delivery') {
        guardIds.push(record.jobId);
        validate = ([job]) => {
          if (job?.stage !== 'Entrega' || job.status === 'Concluído') throw Error('O trabalho precisa estar na etapa de entrega.');
          if (job.versionId !== record.versionId) throw Error('A versão atual mudou. Confira o trabalho antes de entregar.');
        };
        updateParent = () => ({status:'Concluído',next:''});
        action = 'Entrega registrada';
      } else if (record.type === 'opportunity' && record.state === 'Aprovada internamente') {
        if (record.exampleId) guardIds.push(record.exampleId);
        validate = ([example]) => {
          if (!record.exampleId) return;
          if (example?.clearance !== 'Autorizado no escopo registrado') throw Error('Valide a autorização do exemplo antes de aprovar a oportunidade.');
          if (!record.channel || !example.channel.toLowerCase().includes(record.channel.toLowerCase())) throw Error('Confira se o canal da oportunidade está no escopo autorizado do exemplo.');
        };
      }
      await store.save(record,action || (record.revision ? 'Atualizado' : 'Cadastrado'),
        {guardIds,validate,updateParent});
      if (!get(record.id) || (get(record.id).revision ?? 0) === (record.revision ?? 0)) index.set(record.id,{...record,revision:(record.revision ?? 0)+1});
      dialog.close();
      formState = null;
      if (record.type === 'job' && !record.revision) show('job',record.id);
      notice = success;
      render();
    } catch (error) {
      form.querySelector('[role=status]').textContent = error.message || 'Falha ao salvar.';
    } finally {
      saveButton.disabled = false;
      busy = false;
    }
  }

  async function advance(id) {
    const job = get(id);
    if (job.status === 'Arquivado') return;
    const stage = stages[stages.indexOf(job.stage)+1];
    if (!stage) return;
    const version = get(job.versionId);
    const approvalId = version?.id + '-approval';
    const guardIds = stage === 'Publicação' ? [approvalId] : [];
    const validate = ([approval] = []) => {
      const error = transitionError(job,stage,{version,approval});
      if (error) throw Error(error);
    };
    await store.save({...job,stage,next:''},'Etapa: '+stage,{guardIds,validate});
    notice = 'Etapa atualizada para ' + stage + '.';
  }

  root.addEventListener('click', async event => {
    const button = event.target.closest('[data-act]');
    if (!button) return;
    const {act,id} = button.dataset;
    if (act === 'nav') { show(id); return; }
    if (act === 'close') { if (!busy) dialog.close(); return; }
    if (act === 'clear') { filters = {}; render(); return; }
    if (busy || loading || loadError) return;
    notice = '';
    try {
      if (act === 'open') show('job',id);
      if (act === 'new') create(id);
      if (act === 'edit') {
        const record = get(id);
        if (record?.type === 'model' && record.state === 'Validado para reuso') {
          const {name,revision,createdAt,updatedAt,state,evidence,id,...copy} = record;
          create('model',{...copy,name:name+' — variação'});
        } else edit(record);
      }
      if (act === 'job-part') {
        const [,only] = formSections.job.find(([,keys]) => keys.includes(id));
        edit(get(jobId),only,id === 'brief' ? 'Briefing' : id === 'proposal' ? 'Proposta comercial' : 'Pagamento');
      }
      if (act === 'reopen') {
        busy = true;
        try { await store.save({...get(id),stage:'Revisão',next:''},'Revisão reaberta'); } finally { busy = false; }
        notice = 'Revisão reaberta. Registre uma nova versão para alterações.';
      }
      if (act === 'advance') {
        busy = true;
        button.disabled = true;
        try { await advance(id); } finally { button.disabled = false; busy = false; }
      }
      if (act === 'composition') {
        busy = true;
        button.disabled = true;
        try {
          const job = get(id), event = get(job.eventId), client = get(job.clientId), model = get(job.modelId);
          await ensureComposition(job,event,client,model,get(model?.assetId));
          openComposition(id);
        } finally { button.disabled = false; busy = false; }
      }
      if (act === 'import') {
        const project = getProjects().find(p => p.id === id);
        if (project) create('job',{id,name:project.name,product:project.product,payment:project.payment,price:project.price ?? null});
      }
      if (act === 'convert') {
        const lead = get(id);
        if (lead.jobId) {show('job',lead.jobId);return;}
        create('job',{name:lead.name,clientId:lead.clientId || '',product:lead.product || '',request:lead.notes || '',leadId:id});
      }
      if (act === 'use-model') {
        const model = get(id);
        create('job',{modelId:id,product:model.product || '',brief:model.description || ''});
      }
      if (act === 'concept') {
        const concept = concepts.find(c => c.effect === id);
        create('model',{name:concept.name,effect:concept.effect,style:concept.style,description:concept.detail,state:'Em teste'});
      }
      if (act === 'component') create('component',{jobId:id});
      if (act === 'version') {
        const job = get(id);
        if (!['Produção','Revisão'].includes(job.stage)) throw Error('Avance até produção antes de registrar uma versão.');
        const project = getProjects().find(p => p.id === id);
        if (!project) throw Error('Crie e salve a composição primeiro.');
        const components = all('component').filter(c => c.jobId === id).map(c => ({
          id:c.id,name:c.name,category:c.category || '',order:c.order ?? null,state:c.state || '',notes:c.notes || '',
          url:c.url || get(c.assetId)?.url || '',
        }));
        create('version',{jobId:id,composition:snapshotOf(project),components});
      }
      if (act === 'review') {
        const version = get(id), review = get(id+'-review');
        edit(review || draft('review',{id:id+'-review',name:version.name,versionId:id,jobId:version.jobId}));
      }
      if (act === 'feedback' || act === 'approval') {
        const version = get(id);
        create(act,{...(act === 'approval' ? {id:id+'-approval'} : {}),name:version.name,versionId:id,jobId:version.jobId});
      }
      if (act === 'delivery') {
        const job = get(id);
        create('delivery',{id:id+'-delivery',jobId:id,versionId:job.versionId,name:job.name});
      }
      if (!['open','advance','reopen'].includes(act)) return;
    } catch (error) { notice = error.message || 'Não foi possível concluir.'; }
    render();
  },{signal:listeners.signal});
  root.addEventListener('change', event => {
    const field = event.target;
    if (!field.closest('.op-filters') || field.type === 'search') return;
    filters[field.name] = field.value;
    filtersOpen = true;
    render();
  },{signal:listeners.signal});
  root.addEventListener('input', event => {
    if (event.target.name !== 'search' || !event.target.closest('.op-filters')) return;
    filters.search = event.target.value;
    filtersOpen = true;
    render();
  },{signal:listeners.signal});
  root.addEventListener('toggle', event => {
    if (event.target.matches('.op-filters') && root.contains(event.target)) filtersOpen = event.target.open;
  },{capture:true,signal:listeners.signal});
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); },{signal:listeners.signal});
  render();
  return {refresh:render, openJob:id => show(get(id) ? 'job' : 'queue',id), dispose() { store.unsubscribe(); listeners.abort(); dialog.close(); }};
}
