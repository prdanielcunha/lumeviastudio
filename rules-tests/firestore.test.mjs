import{readFileSync}from'node:fs';import{before,after,beforeEach,test}from'node:test';import{initializeTestEnvironment,assertSucceeds,assertFails}from'@firebase/rules-unit-testing';import{doc,collection,setDoc,getDoc,getDocs,deleteDoc,serverTimestamp,Timestamp}from'firebase/firestore';
let env;const id='12345678-1234-4abc-8abc-123456789abc',expired='12345678-1234-4abc-8abc-123456789abd';const invite={name:'Evento fictício',date:'20 de dezembro',venue:'Salão',published:true,expiresAt:Timestamp.fromMillis(Date.now()+3600000),effect:'wand',threshold:.65};const project={id,client:'Dados internos',price:179.9};const response={name:'Convidado fictício',attending:true,partySize:2};
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-lumevia',firestore:{rules:readFileSync('firestore.rules','utf8')}})});
after(async()=>{await env?.cleanup()});
beforeEach(async()=>{await env.clearFirestore();await env.withSecurityRulesDisabled(async c=>{const db=c.firestore();await setDoc(doc(db,'admins','admin'),{active:true});await setDoc(doc(db,'admins','inactive'),{active:false});await setDoc(doc(db,'projects',id),project);await setDoc(doc(db,'invites',id),invite);await setDoc(doc(db,'invites',expired),{...invite,expiresAt:Timestamp.fromMillis(Date.now()-100000)});await setDoc(doc(db,'invites',id,'rsvp','other'),{...response,updatedAt:Timestamp.now()})})});
const anon=()=>env.unauthenticatedContext().firestore(),user=(uid='guest')=>env.authenticatedContext(uid).firestore(),admin=()=>user('admin');
test('visitante só lê convite ativo por identificador',async()=>{await assertSucceeds(getDoc(doc(anon(),'invites',id)));await assertFails(getDocs(collection(anon(),'invites')));await assertFails(getDoc(doc(anon(),'invites',expired)));await assertFails(getDoc(doc(anon(),'projects',id)))});
test('não é possível elevar privilégios pelo cliente',async()=>{await assertFails(setDoc(doc(user(),'admins','guest'),{active:true}));await assertFails(setDoc(doc(user('inactive'),'admins','inactive'),{active:true}));await assertFails(getDocs(collection(user(),'admins')));await assertFails(getDoc(doc(user(),'admins','admin')));await assertSucceeds(getDoc(doc(admin(),'admins','admin')))});
test('somente administrador ativo lê e grava projetos',async()=>{await assertSucceeds(getDocs(collection(admin(),'projects')));await assertSucceeds(setDoc(doc(admin(),'projects',id),project));for(const db of [anon(),user(),user('inactive')]){await assertFails(getDoc(doc(db,'projects',id)));await assertFails(setDoc(doc(db,'projects',id),project))}});
test('publicação exige equipe, validade e campos públicos',async()=>{await assertSucceeds(setDoc(doc(admin(),'invites',id),invite));await assertFails(setDoc(doc(user(),'invites',id),invite));await assertFails(setDoc(doc(admin(),'invites',id),{...invite,client:'privado'}));await assertFails(setDoc(doc(admin(),'invites',id),{...invite,expiresAt:Timestamp.fromMillis(Date.now()-1000)}));await assertFails(setDoc(doc(admin(),'invites',id),{...invite,threshold:10}));await assertFails(setDoc(doc(admin(),'invites',id),{...invite,effect:'invalid'}))});
test('RSVP válido e atualização idempotente por UID',async()=>{const db=user();const ref=doc(db,'invites',id,'rsvp','guest');await assertSucceeds(setDoc(ref,{...response,updatedAt:serverTimestamp()}));await assertSucceeds(setDoc(ref,{name:'Convidado fictício',attending:false,partySize:0,updatedAt:serverTimestamp()}));await assertSucceeds(getDoc(ref));await assertSucceeds(getDocs(collection(admin(),'invites',id,'rsvp')))});
test('RSVP não pode falsificar identidade, ler terceiros ou enviar campos extras',async()=>{const db=user(),ref=doc(db,'invites',id,'rsvp','guest');await assertFails(setDoc(doc(db,'invites',id,'rsvp','other'),{...response,updatedAt:serverTimestamp()}));await assertFails(getDoc(doc(db,'invites',id,'rsvp','other')));await assertFails(getDocs(collection(db,'invites',id,'rsvp')));await assertFails(setDoc(ref,{...response,partySize:100,updatedAt:serverTimestamp()}));await assertFails(setDoc(ref,{...response,partySize:0,updatedAt:serverTimestamp()}));await assertFails(setDoc(ref,{...response,phone:'privado',updatedAt:serverTimestamp()}));await assertFails(setDoc(doc(anon(),'invites',id,'rsvp','guest'),{...response,updatedAt:serverTimestamp()}))});
test('retirada ou expiração bloqueia novas confirmações',async()=>{await assertFails(setDoc(doc(user(),'invites',expired,'rsvp','guest'),{...response,updatedAt:serverTimestamp()}));await assertSucceeds(deleteDoc(doc(admin(),'invites',id)));await assertFails(setDoc(doc(user(),'invites',id,'rsvp','guest'),{...response,updatedAt:serverTimestamp()}));await assertSucceeds(getDocs(collection(admin(),'invites',id,'rsvp')))});
test('registros comerciais são privados e versões aprovadas são preservadas', async () => {
  const db = admin();
  const ref = (key, firestore = db) => doc(firestore,'operations',key);
  const data = (type,fields = {}) => ({
    type, name:'Registro de teste', revision:1, createdAt:serverTimestamp(), updatedAt:serverTimestamp(), ...fields,
  });
  const job = data('job',{stage:'Revisão',status:'Ativo',product:'Magic',versionId:'ver'});
  const version = data('version',{jobId:id,composition:{
    name:invite.name,date:invite.date,venue:invite.venue,effect:invite.effect,threshold:invite.threshold,product:'Magic',
  }});
  const approval = data('approval',{jobId:id,versionId:'ver',by:'Equipe',date:'2027-01-01',notes:'Aceite registrado no teste.'});
  const check = data('review',{jobId:id,versionId:'ver',ios:'Aprovado',whatsapp:'Aprovado',android:'Aprovado',layout:'Aprovado',
    video:'Não se aplica',gesture:'Aprovado',links:'Aprovado',rights:'Aprovado',delivery:'Aprovado'});
  await assertSucceeds(setDoc(ref(id),job));
  await assertSucceeds(setDoc(ref('ver'),version));
  await assertFails(setDoc(ref('ver-approval'),approval));
  await assertFails(setDoc(doc(db,'invites',id),invite));
  await assertSucceeds(setDoc(ref('ver-review'),check));
  await assertSucceeds(setDoc(ref('ver-approval'),approval));
  await assertFails(setDoc(ref('ver'),version));
  await assertFails(deleteDoc(ref('ver-approval')));
  const savedJob = (await getDoc(ref(id))).data();
  await assertSucceeds(setDoc(ref(id),{...savedJob,stage:'Publicação',revision:2,updatedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(db,'invites',id),{...invite,name:'Alteração não aprovada'}));
  await assertSucceeds(setDoc(doc(db,'invites',id),invite));
  for (const firestore of [anon(), user(), user('inactive')]) {
    await assertFails(getDoc(ref(id,firestore)));
    await assertFails(getDocs(collection(firestore,'operations')));
    await assertFails(setDoc(ref('new',firestore),data('client')));
  }
});
