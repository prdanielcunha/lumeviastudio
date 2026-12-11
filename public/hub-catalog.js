// Public commercial contract owned by MillionsNest Hub. No authenticated or internal data.
export const HUB_CATALOG_URL='https://www.millionsnest.com/api/v1/public/commercial/catalogs/lumevia';
const fail=()=>{throw Error('Catálogo comercial indisponível ou inválido.')};
const number=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max?n:fail();
const text=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[\u0000-\u001f\u007f]/.test(s)?s:fail();
export function normalizeHubCatalog(d){
 if(d?.schemaVersion!==1||d.appId!=='lumevia'||d.currency!=='BRL'||!/^\d{4}-\d{2}-\d{2}\.\d+$/.test(d.version)||!Number.isSafeInteger(d.revision)||d.revision<1||!Array.isArray(d.products)||!Array.isArray(d.extras)||d.products.length>60||d.extras.length>60)fail();
 const ids=new Set();
 function item(p){const id=text(p?.id,64);if(!/^[a-z0-9][a-z0-9-]*$/.test(id)||ids.has(id)||p.active!==true)fail();ids.add(id);return {id,name:text(p.name,90),price:number(p.priceInCents,1,100000000)}}
 const featured=[];
 const products=d.products.map(p=>{const x=item(p);if(p.type!=='service'||p.billing!=='quote'||p.interval!=='one_time'||typeof p.featured!=='boolean')fail();if(p.featured)featured.push(x.id);const out={id:x.id,name:x.name,launchCents:x.price,scope:text(p.description,600)};
 if(p.previousPriceInCents!==undefined){out.previousLaunchCents=number(p.previousPriceInCents,x.price+1,100000000);if(p.previousScope!==undefined)out.previousScope=text(p.previousScope,150)}return out});
 const extras=d.extras.map(p=>{const x=item(p);return {id:x.id,name:x.name,minCents:x.price,...(p.maxPriceInCents!==undefined?{maxCents:number(p.maxPriceInCents,x.price,100000000)}:{})}});
 const p=d.policy;if(!p||p.finalQuoteRequired!==true||typeof p.ownErrorsFree!=='boolean')fail();const depositPercent=number(p.depositPercent,0,100),approvalBalancePercent=number(p.approvalBalancePercent,0,100);if(depositPercent+approvalBalancePercent!==100)fail();
 return {version:d.version,revision:d.revision,brand:'Lumévia Studio',currency:'BRL',status:'hub',products,extras,policy:{depositPercent,approvalBalancePercent,minorRevisionRounds:number(p.minorRevisionRounds,0,20),ownErrorsFree:p.ownErrorsFree,urgentSurchargePercent:number(p.urgentSurchargePercent,0,200),finalQuoteRequired:true,linkValidityByQuote:true,deliveryByQuote:true,publicFormats:featured}};
}
export async function fetchHubCatalog(fetchImpl=fetch){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000);try{const response=await fetchImpl(HUB_CATALOG_URL,{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});if(!response.ok)fail();const body=await response.text();if(body.length>150000)fail();return normalizeHubCatalog(JSON.parse(body))}finally{clearTimeout(timer)}}
export const isLiveCatalog=typeof location!=='undefined'&&!['localhost','127.0.0.1','[::1]',''].includes(location.hostname);
