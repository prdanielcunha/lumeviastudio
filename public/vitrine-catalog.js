import {displayPairs} from './combos.js';
import {commercialCatalog,catalogVerified,isLiveCatalog} from './catalog.js';
const money=n=>'R$ '+(n/100).toFixed(2).replace('.',',');
const labels={'digital':['Digital','Convite digital com botões'],'magic':['Magic','Revelação interativa sem filme'],'cinema':['Cinema','Filme de Convite'],'cinema-experience':['Cinema Experience','Filme + Convite Interativo'],'signature':['Signature','Filme cinematográfico exclusivo'],'signature-experience':['Signature Experience','Experiência cinematográfica exclusiva']};
const initialScopes={'cinema':'Modelo de catálogo adaptado, até 20 s, trilha, edição e MP4.','cinema-experience':'Modelo de catálogo adaptado, até 30 s, transição, efeito existente, link e menu conforme escopo.'};
const label=p=>labels[p.id]?.[0]===p.name?labels[p.id][1]:p.name;
// The existing commercial WhatsApp destination is retained for contextual drafts.
const contactUrl=(name)=>'https://wa.me/554399907071?text='+encodeURIComponent("Oi, Lumévia! Vim pelo site e gostaria de pedir um orçamento."+'\n\n*Formato:* '+name);
const value=p=>p.id==='cinema'?'filme':p.id==='cinema-experience'?'interativo':p.id;
const prazo={'digital':1,'magic':2,'cinema':2,'cinema-experience':3,'signature':5,'signature-experience':7};
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
function reference(p){if(!p.previousLaunchCents)return null;const n=el('small',p.previousScope?'Tabela anterior ('+p.previousScope+'): ':'Tabela anterior: ','previous-price');n.append(el('s',money(p.previousLaunchCents)));return n}
function price(p,n){n.replaceChildren(el('span','A partir de'),el('strong',money(p.launchCents)));const old=reference(p);if(old)n.append(old);if(prazo[p.id])n.append(el('small','Prévia em até '+prazo[p.id]+(prazo[p.id]>1?' dias úteis':' dia útil'),'delivery-time'))}
export function renderLiveCatalog(d){
 displayPairs(d,money,contactUrl,label);
 const root=document.documentElement,available=!!d;
 const products=d?.products||[],extras=d?.extras||[],policy=d?.policy;const find=id=>products.find(p=>p.id===id),cinema=find('cinema'),experience=find('cinema-experience');
 const status=document.querySelector('#catalog-status'),head=document.querySelector('.pricing-head > p');
 status.textContent=available?(products.length?'':'Não há formatos publicados no momento. Converse com nossa equipe.'):'Não foi possível consultar os valores agora. Fale conosco pelo WhatsApp.';
 status.hidden=available&&products.length>0;
 head.textContent=available?(cinema?'Filmes a partir de '+money(cinema.launchCents)+'. ':'')+(experience?'Filme + interação a partir de '+money(experience.launchCents)+'. ':'')+'Consulte os formatos e condições.':'Converse com nossa equipe para consultar os valores atuais.';
 for(const node of document.querySelectorAll('[data-pricing]')){const p=find(node.dataset.pricing),card=node.closest('article');card.hidden=!p||!policy?.publicFormats.includes(p.id);if(!p)continue;price(p,node);const contact=card.querySelector('a[data-format]');if(contact)contact.href=contactUrl(label(p));if(initialScopes[p.id]!==p.scope){card.querySelector('.offer-includes').replaceChildren(el('li',p.scope));card.querySelector('.offer-description').textContent=p.scope;}if(labels[p.id]?.[0]!==p.name)card.querySelector('.delivery').textContent=p.name;}
 const difference=document.querySelector('.offer-difference');difference.hidden=!(cinema&&experience&&experience.launchCents>cinema.launchCents);if(!difference.hidden)difference.textContent='+ '+money(experience.launchCents-cinema.launchCents)+' no valor inicial para incluir a interação.';
 const full=document.querySelector('#catalogo-completo'),shortcut=document.querySelector('.catalog-shortcut');full.hidden=!available||!(products.length||extras.length);shortcut.hidden=full.hidden;shortcut.replaceChildren('Comparar todos os '+products.length+' formatos e valores ',el('span','↓'));document.querySelector('.catalog-overline').textContent='CATÁLOGO COMPLETO · '+products.length+' FORMATOS';document.querySelector('.catalog-summary-copy small').textContent='Conheça os formatos e serviços adicionais disponíveis.';
 const rows=products.map(p=>{const li=el('li',undefined,'catalog-row');li.dataset.catalogProduct=p.id;const title=el('div');title.append(el('h4',label(p)),el('p',p.scope));const v=el('div',undefined,'catalog-value');price(p,v);const a=el('a','Quero meu convite');a.href=contactUrl(label(p));a.dataset.format=value(p);a.dataset.contactChannel='whatsapp';a.dataset.contactPlacement='catalog';v.append(a);li.append(title,v);return li});
 document.querySelector('.catalog-list').replaceChildren(...rows);const addList=document.querySelector('.catalog-addons ul');const addRows=extras.map((p,i)=>{const li=el('li');li.dataset.catalogExtra=String(i);li.append(el('span',p.name),el('strong',money(p.minCents)+(p.maxCents?' a '+money(p.maxCents):'')));return li});if(policy?.urgentSurchargePercent){const li=el('li');li.append(el('span','Entrega urgente, se disponível'),el('strong','+'+policy.urgentSurchargePercent+'%'));addRows.push(li)}addList.replaceChildren(...addRows);document.querySelector('.catalog-addons').hidden=!addRows.length;
 const note=document.querySelector('.pricing-note');note.hidden=!available;note.textContent=policy?'Valores iniciais, conforme escopo e disponibilidade. '+policy.minorRevisionRounds+' rodada(s) de pequenos ajustes. '+(policy.ownErrorsFree?'Correções de nossos erros sem custo. ':'')+'Os valores riscados identificam a tabela anterior; diferenças de escopo são indicadas.':'';
 root.dataset.catalogState=available?'ready':'unavailable';if(d?.version)root.dataset.catalogVersion=d.version;else delete root.dataset.catalogVersion;
 document.dispatchEvent(new CustomEvent('lumevia-catalog-rendered'));
}
function apply(){if(isLiveCatalog)renderLiveCatalog(catalogVerified?commercialCatalog:null);else{displayPairs(commercialCatalog,money,contactUrl,label);document.documentElement.dataset.catalogState='ready';document.querySelector('#catalog-status').hidden=true;}}
apply();document.addEventListener('lumevia-catalog-updated',apply);
