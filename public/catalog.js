// Gerado a partir de config/lumevia-pricing.v1.json; igualdade verificada em testes.
const LOCAL_CATALOG={
  "version": "2026-12-11.1",
  "brand": "Lumévia Studio",
  "currency": "BRL",
  "status": "lancamento_comercial",
  "firstOrdersTarget": 20,
  "products": [
    {
      "id": "digital",
      "name": "Digital",
      "launchCents": 2990,
      "regularCents": 3490,
      "scope": "Arte personalizada e botões; sem filme ou revelação.",
      "previousLaunchCents": 3990
    },
    {
      "id": "magic",
      "name": "Magic",
      "launchCents": 4490,
      "regularCents": 5490,
      "scope": "Arte, efeito de revelação disponível, música e menu; sem filme.",
      "previousLaunchCents": 7990
    },
    {
      "id": "cinema",
      "name": "Cinema",
      "launchCents": 5990,
      "regularCents": 7990,
      "scope": "Modelo de catálogo adaptado, até 20 s, trilha, edição e MP4.",
      "previousLaunchCents": 11990,
      "previousScope": "até 30 s"
    },
    {
      "id": "cinema-experience",
      "name": "Cinema Experience",
      "launchCents": 9990,
      "regularCents": 11990,
      "scope": "Modelo de catálogo adaptado, até 30 s, transição, efeito existente, link e menu conforme escopo.",
      "previousLaunchCents": 17990,
      "previousScope": "até 40 s"
    },
    {
      "id": "signature",
      "name": "Signature",
      "launchCents": 14990,
      "regularCents": 18990,
      "scope": "Roteiro, personagens, cenários e falas do zero; MP4; orçamento conforme complexidade.",
      "previousLaunchCents": 24990
    },
    {
      "id": "signature-experience",
      "name": "Signature Experience",
      "launchCents": 18990,
      "regularCents": 24990,
      "scope": "Filme original, interação sob medida, link, menu e minivídeo; orçamento conforme complexidade.",
      "previousLaunchCents": 34990
    }
  ],
  "extras": [
    {
      "name": "Cena adicional",
      "minCents": 2990
    },
    {
      "name": "Mascote personalizado",
      "minCents": 3990
    },
    {
      "name": "Save the date animado",
      "minCents": 1990
    },
    {
      "name": "Lembrete animado",
      "minCents": 1990
    },
    {
      "name": "Vídeo de agradecimento",
      "minCents": 2990
    },
    {
      "name": "Abertura para telão",
      "minCents": 7990,
      "maxCents": 24990
    },
    {
      "name": "Retrospectiva",
      "minCents": 8990,
      "maxCents": 29990
    },
    {
      "name": "Identidade visual",
      "minCents": 11990,
      "maxCents": 29990
    },
    {
      "name": "Experiência digital completa",
      "minCents": 24990,
      "maxCents": 69990
    },
    {
      "name": "Ajuste adicional após aprovação",
      "minCents": 1990
    },
    {
      "name": "Novo efeito exclusivo",
      "minCents": 9990
    },
    {
      "name": "Lembrete digital",
      "minCents": 990
    }
  ],
  "policy": {
    "depositPercent": 50,
    "approvalBalancePercent": 50,
    "minorRevisionRounds": 1,
    "ownErrorsFree": true,
    "urgentSurchargePercent": 30,
    "finalQuoteRequired": true,
    "linkValidityByQuote": true,
    "deliveryByQuote": true,
    "publicFormats": [
      "cinema",
      "cinema-experience"
    ]
  }
};
import {fetchHubCatalog,isLiveCatalog} from './hub-catalog.js';
export let commercialCatalog=LOCAL_CATALOG;
export let catalogVerified=!isLiveCatalog;
export let catalog=[];
let pending=null,lastAttempt=0;
function project(){catalog= commercialCatalog.products.map(p=>({name:p.name,price:p.launchCents/100,description:p.scope,regularPrice:p.regularCents===undefined?undefined:p.regularCents/100,id:p.id}));}
export async function refreshCommercialCatalog({force=false}={}){
 if(!isLiveCatalog){project();return commercialCatalog}
 if(pending)return pending;
 if(!force&&Date.now()-lastAttempt<10000)return catalogVerified?commercialCatalog:null;
 lastAttempt=Date.now();
 pending=(async()=>{try{commercialCatalog=await fetchHubCatalog();catalogVerified=true}catch{catalogVerified=false;commercialCatalog={...LOCAL_CATALOG,version:'indisponível',products:[],extras:[],policy:{...LOCAL_CATALOG.policy,publicFormats:[]}}}project();if(typeof document!=='undefined')document.dispatchEvent(new CustomEvent('lumevia-catalog-updated'));return catalogVerified?commercialCatalog:null})().finally(()=>{pending=null});
 return pending;
}
if(isLiveCatalog){await refreshCommercialCatalog({force:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshCommercialCatalog()});window.addEventListener('focus',()=>void refreshCommercialCatalog());setInterval(()=>{if(!document.hidden)void refreshCommercialCatalog()},60000)}else project();
export {isLiveCatalog};
