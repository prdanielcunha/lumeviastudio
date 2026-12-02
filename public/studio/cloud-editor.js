import {mountOperations} from './operations.js';
import {sameComposition} from './operation-model.js';
import * as F from '/cloud.js';import {publicFields,validMedia,newId} from '/model.js';import {normalizeEffect,effectCatalog} from '/effects.js';
const $=s=>document.querySelector(s),form=$('#editor');let ctx,projects=[],active=null,admin=null,operation=null,stopProjects=null;const status=(s)=>$('#status').textContent=s;const gate=s=>$('#gate-status').textContent=s;
function reset(){stopProjects?.();stopProjects=null;operation?.dispose();operation=null;switchWorkspace(false);admin=null;projects=[];active=null;form.reset();$('#projects').replaceChildren();$('#rsvp').replaceChildren();$('#link').hidden=true;$('#copy').hidden=true;$('#dashboard').hidden=true;$('#gate').hidden=false;$('#logout').hidden=true}
function switchWorkspace(compose) {
  $('#composition').hidden=!compose;
  $('#operation').hidden=compose;
  for(const [id,pressed] of [['show-operation',!compose],['show-composition',compose]]){
    $('#'+id).setAttribute('aria-pressed',String(pressed));
    $('#'+id).classList.toggle('outline',!pressed);
  }
}
function openComposition(id) {active=id;switchWorkspace(true);render();$('#composition').scrollIntoView({block:'start'});}
async function ensureComposition(job,event,client,model,asset) {
  if(selected()?.id===job.id || projects.some(p=>p.id===job.id))return;
  const p={...seed(),id:job.id,name:event?.name||job.name,client:client?.name||'',
    date:[event?.date?.split('-').reverse().join('/'),event?.time].filter(Boolean).join(' às '),
    venue:event?.venue||'',address:event?.address||'',product:job.product||'',price:job.price??null,
    payment:job.payment||'Pendente',expires:'',status:'Rascunho',...normalizeEffect({effect:model?.effect})};
  if(model?.state==='Validado para reuso'&&asset?.clearance==='Autorizado no escopo registrado'&&validMedia(asset.url)){
    if(asset.category==='Imagem')p.art=asset.url;
    if(asset.category==='Vídeo')p.video=asset.url;
  }
  const ref=F.doc(ctx.db,'projects',job.id);
  const saved=await F.runTransaction(ctx.db,async tx=>{
    const current=(await tx.get(ref)).data();
    if(current)return current;
    tx.set(ref,p);
    return p;
  });
  if(!projects.some(row=>row.id===job.id))projects.push(saved);
}
$('#show-operation').onclick=()=>{switchWorkspace(false);if(active)operation?.openJob(active);};
$('#show-composition').onclick=()=>switchWorkspace(true);
const expiration=()=>new Date(Date.now()+30*86400000).toISOString().slice(0,10);
const seed=()=>({id:newId(),name:'Novo projeto',age:'',date:'',venue:'',address:'',expires:expiration(),client:'',product:'Cinema Experience',price:null,payment:'Pendente',status:'Rascunho',color:'#73ffdc',threshold:.65,gifts:'',dress:'',video:'',art:'',wand:'',published:false,...normalizeEffect({})});
const selected=()=>projects.find(p=>p.id===active);
function render(){const p=selected();operation?.refresh();$('#projects').replaceChildren();for(const q of projects){const b=document.createElement('button');b.className='project'+(q.id===active?' active':'');b.textContent=q.name+' · '+q.status;b.onclick=()=>{active=q.id;render()};$('#projects').append(b)}form.reset();$('#rsvp').replaceChildren();if(!p){$('#link').hidden=true;$('#copy').hidden=true;return}for(const[k,v]of Object.entries({...p,...normalizeEffect(p)}))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v;$('#link').hidden=!p.published;$('#copy').hidden=!p.published;$('#link').href='/c/'+p.id;status('Projeto selecionado.')}
function data(){if(!selected())throw Error('Crie um projeto primeiro.');if(!form.reportValidity())throw Error('Revise os campos.');const p={...selected()};for(const[k,v]of new FormData(form))p[k]=['price','threshold','objectScale','objectAngle','anchorX','anchorY','brushSize','intensity'].includes(k)?(v === '' && k === 'price' ? null : Number(v)):v;for(const k of ['art','wand','video','effectVideo'])if(!validMedia(p[k]))throw Error('URL de mídia inválida: '+k);return p}
async function save(p){const ref=F.doc(ctx.db,'projects',p.id);p=await F.runTransaction(ctx.db,async tx=>{const current=(await tx.get(ref)).data();const saved={...p,published:current?.published===true};tx.set(ref,saved);return saved;});const n=projects.findIndex(q=>q.id===p.id);if(n<0)projects.push(p);else projects[n]=p;active=p.id;render()}
function logPublication(tx,job,id,action){
  tx.set(F.doc(F.collection(ctx.db,'operations')),{type:'history',targetId:id,targetType:'job',
    targetName:job.name,action,actor:admin.displayName||admin.uid,at:F.serverTimestamp(),revision:job.revision});
}
async function withdraw(p,statusValue){
  const ref=F.doc(ctx.db,'projects',p.id);
  const updated=await F.runTransaction(ctx.db,async tx=>{
    const current=(await tx.get(ref)).data();
    const job=(await tx.get(F.doc(ctx.db,'operations',p.id))).data();
    if(!current)throw Error('Projeto não encontrado.');
    tx.delete(F.doc(ctx.db,'invites',p.id));
    tx.update(ref,{published:false,status:statusValue});
    if(job && current.published)logPublication(tx,job,p.id,'Convite retirado do ar');
    return {...current,published:false,status:statusValue};
  });
  projects=projects.map(q=>q.id===p.id?updated:q);
  render();
}
function safe(fn){return async e=>{e?.preventDefault();try{if(!admin)throw Error('Acesso não autorizado.');await fn();}catch(e){status(e.message||'Falha ao concluir.')}}}
form.onsubmit=safe(async()=>{await save(data());status('Rascunho salvo.')});$('#new').onclick=safe(async()=>save(seed()));$('#duplicate').onclick=safe(async()=>{const p=data();await save({...p,id:newId(),name:p.name+' — cópia',published:false,status:'Rascunho'})});$('#archive').onclick=safe(async()=>{const p=data();await withdraw(p,'Arquivado');status('Arquivado e retirado do ar.')});
$('#publish').onclick=safe(async()=>{const p=data();if(effectCatalog[normalizeEffect(p).effect].kind==='tap'&&(!p.wand||!p.effectVideo))throw Error('Inclua objeto e animação próprios antes de publicar este efeito.');if(!p.name||!p.date||!p.venue)throw Error('Preencha nome, data e local.');if(p.product.includes('Cinema')||p.product.includes('Signature'))if(!p.video)throw Error('Informe o filme final.');const expiry=new Date(p.expires+'T23:59:59-03:00');if(!Number.isFinite(+expiry)||expiry<=new Date())throw Error('Validade deve estar no futuro.');await F.runTransaction(ctx.db,async tx=>{
  const job=(await tx.get(F.doc(ctx.db,'operations',p.id))).data();
  if(job){
    if(['Convite estático','Cinema','Signature'].includes(p.product))throw Error('Registre a entrega do arquivo no pedido da operação.');
    if(!['Publicação','Entrega'].includes(job.stage)||['Arquivado','Concluído'].includes(job.status)||!job.versionId)throw Error('Avance o pedido para publicação pelo painel de operação.');
    const version=(await tx.get(F.doc(ctx.db,'operations',job.versionId))).data();
    const approval=(await tx.get(F.doc(ctx.db,'operations',job.versionId+'-approval'))).data();
    if(!version||!approval||job.product!==p.product||!sameComposition(version,p))throw Error('A publicação exige a versão aprovada atual. Revise as alterações na operação.');
    logPublication(tx,job,p.id,'Convite publicado · V'+version.sequence);
  }else if(p.status!=='Aprovado')throw Error('Marque como Aprovado antes de publicar.');
  tx.set(F.doc(ctx.db,'invites',p.id),{...publicFields(p),expiresAt:F.Timestamp.fromDate(expiry),published:true});
  tx.set(F.doc(ctx.db,'projects',p.id),{...p,status:'Aprovado',published:true});
});projects=projects.map(q=>q.id===p.id?{...p,status:'Aprovado',published:true}:q);render();status('Convite publicado. Compartilhe apenas com convidados autorizados.')});
$('#unpublish').onclick=safe(async()=>{const p=data();await withdraw(p,p.status);status('Convite retirado do ar.')});
$('#copy').onclick=safe(async()=>{const p=selected();if(!p?.published)throw Error('Convite não publicado.');await navigator.clipboard.writeText(new URL('/c/'+p.id,location.origin).href);status('Link copiado.')});$('#preview').onclick=safe(async()=>{const p=data();$('#preview-dialog').showModal();const frame=$('#preview-frame');const send=()=>frame.contentWindow.postMessage({type:'lumevia-preview',config:publicFields(p)},location.origin);frame.onload=send;frame.src='/studio/preview.html'});$('#close-preview').onclick=()=>$('#preview-dialog').close();
$('#backup').onclick=safe(async()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(projects,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='lumevia-projetos.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$('#load-rsvp').onclick=safe(async()=>{const p=selected();if(!p)throw Error('Selecione um projeto.');const snap=await F.getDocs(F.collection(ctx.db,'invites',p.id,'rsvp'));$('#rsvp').replaceChildren();for(const d of snap.docs){const row=document.createElement('div'),r=d.data();row.textContent=r.name+' · '+(r.attending?'Confirmado':'Não vai')+' · '+r.partySize+' pessoa(s)';$('#rsvp').append(row)}if(snap.empty)$('#rsvp').textContent='Nenhuma confirmação.'});
$('#export-rsvp').onclick=safe(async()=>{const p=selected();if(!p)throw Error('Selecione um projeto.');const snap=await F.getDocs(F.collection(ctx.db,'invites',p.id,'rsvp'));const quote=v=>'"'+String(v??'').replace(/^[=+@\-\t\r\n]/,"'try{ctx=await F.connect();").replaceAll('"','""')+'"';const csv=['Nome;Presença;Pessoas',...snap.docs.map(d=>{const r=d.data();return [r.name,r.attending?'Sim':'Não',r.partySize].map(quote).join(';')})].join('\r\n');const u=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='confirmacoes-'+p.id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});try{ctx=await F.connect();$('#login').disabled=false;gate('Entre com sua conta Google.');$('#login').onclick=async()=>{try{await F.signInWithPopup(ctx.auth,new F.GoogleAuthProvider())}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code))await F.signInWithRedirect(ctx.auth,new F.GoogleAuthProvider());else gate(e.message)}};$('#logout').onclick=()=>F.signOut(ctx.auth);F.getRedirectResult(ctx.auth).catch(e=>gate(e.message));F.onAuthStateChanged(ctx.auth,async user=>{reset();if(!user)return;try{const allowed=await F.getDoc(F.doc(ctx.db,'admins',user.uid));if(!allowed.exists()||allowed.data().active!==true){gate('Conta sem autorização da equipe. UID: '+user.uid);$('#logout').hidden=false;return}const snap=await F.getDocs(F.collection(ctx.db,'projects'));if(ctx.auth.currentUser?.uid!==user.uid)return;admin=user;projects=snap.docs.map(d=>d.data());active=projects[0]?.id||null;$('#gate').hidden=true;$('#dashboard').hidden=false;$('#logout').hidden=false;
operation=mountOperations($('#operation'),{db:ctx.db,user,getProjects:()=>projects,openComposition,ensureComposition});
stopProjects=F.onSnapshot(F.collection(ctx.db,'projects'),snapshot=>{projects=snapshot.docs.map(d=>d.data());operation?.refresh();},error=>status(error.message));
render()}catch(e){gate('Falha de acesso: '+e.message);$('#logout').hidden=false}})}catch(e){gate('Ambiente ainda não conectado: '+e.message)}