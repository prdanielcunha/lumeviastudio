// Optional first-party measurement. Nothing leaves the page before explicit opt-in.
// Mount only on the public storefront, after the operator verifies the enabled API.
export function mountMarketingMetrics({root=document,send=event=>fetch('/api/marketing/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:1,event}),credentials:'omit',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{}),locationPath=location.pathname}={}){
  if(locationPath!=='/')return null;
  const panel=root.querySelector('#marketing-consent');
  if(!panel)return null;
  const yes=panel.querySelector('[data-metrics-yes]'),no=panel.querySelector('[data-metrics-no]'),status=panel.querySelector('[data-metrics-status]');
  const manage=root.querySelector('#marketing-preferences');
  if(!yes||!no||!status||!manage)return null;
  manage.hidden=false;
  panel.hidden=true;
  manage.setAttribute('aria-expanded','false');
  manage.addEventListener('click',()=>{
    panel.hidden=!panel.hidden;
    manage.setAttribute('aria-expanded',String(!panel.hidden));
    if(!panel.hidden){panel.scrollIntoView({block:'nearest'});yes.focus({preventScroll:true})}
  });
  let enabled=false,seen=new Set();
  const record=event=>{if(!enabled||seen.has(event))return;seen.add(event);try{void Promise.resolve(send(event)).catch(()=>{})}catch{}};
  yes.addEventListener('click',()=>{if(enabled)return;enabled=true;status.textContent='Medição opcional ativada nesta página.';record('visit')});
  no.addEventListener('click',()=>{enabled=false;status.textContent='Medição desativada.'});
  root.addEventListener('lumevia-play',event=>{const video=event.detail;if(!video||typeof video.addEventListener!=='function')return;record('film_started');video.addEventListener('ended',()=>record('film_completed'),{once:true})});
  for(const video of root.querySelectorAll('[data-inline-film] video')){video.addEventListener('play',()=>record('film_started'));video.addEventListener('ended',()=>record('film_completed'))}
  const teaser=root.querySelector('#teaser');
  root.querySelector('#teaser-control')?.addEventListener('click',()=>{if(enabled&&teaser?.paused){teaser.addEventListener('playing',()=>record('film_started'),{once:true});teaser.addEventListener('ended',()=>record('film_completed'),{once:true})}else if(enabled&&!teaser?.paused){/* pausing autoplay is not a deliberate play */}});
  root.addEventListener('lumevia-reveal-complete',()=>record('reveal_completed'));
  const pricing=root.querySelector('#formatos');
  if(pricing&&typeof IntersectionObserver!=='undefined'){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))record('pricing_viewed')},{threshold:0.15});io.observe(pricing)}
  const catalog=root.querySelector('#catalogo-completo');
  catalog?.addEventListener('toggle',()=>{if(catalog.open){record('pricing_viewed');record('catalog_opened')}});
  root.addEventListener('click',event=>{const link=event.target.closest?.('a');if(link?.getAttribute('href')==='#orcamento')record('quote_started');if(['whatsapp-contact','whatsapp-direct'].includes(link?.id))record('whatsapp_clicked')});
  root.querySelector('#quote-form')?.addEventListener('input',()=>record('quote_started'));
  // Never imply that a click is a lead or a paid contract.
  return {record};
}

export async function bootstrapMarketingMetrics(){
 if(location.pathname!=='/'||document.body?.dataset.marketingEnabled!=='true')return;
 try{const response=await fetch('/api/healthz',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});if(!response.ok)return;const health=await response.json();if(health.service!=='lumevia-api'||health.marketingEnabled!==true)return;mountMarketingMetrics();}catch{}
}
if(typeof document!=='undefined')void bootstrapMarketingMetrics();
