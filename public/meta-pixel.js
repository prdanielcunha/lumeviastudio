// Meta Pixel for the Lumévia commercial homepage only.
// No Meta script, noscript image, or event is loaded before explicit marketing consent.
// An empty ID is deliberately inert until the business supplies its actual Pixel ID.
export const metaProductData = (data = {}) => ({...data, product:'lumevia', content_category:'lumevia'});
export const META_CONSENT_KEY = 'lumevia-meta-pixel-consent-v2';
export const isMetaPixelId = value => typeof value === 'string' && /^\d{8,20}$/.test(value);
export const isMetaStorefront = pathname => pathname === '/' || pathname === '/catalogo/';

function readChoice(storage) {
  try {
    const choice = storage?.getItem(META_CONSENT_KEY);
    return choice === 'granted' || choice === 'denied' ? choice : null;
  } catch { return null; }
}
function saveChoice(storage, choice) {
  try { storage?.setItem(META_CONSENT_KEY, choice); } catch { /* private browsing */ }
}

function ensureMetaQueue(win, root) {
  if (typeof win.fbq === 'function') return;
  const fbq = function () { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  win.fbq = fbq;
  if (!win._fbq) win._fbq = fbq;
  const script = root.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  (root.head || root.documentElement).appendChild(script);
}

export function mountMetaPixel({
  root = document,
  win = window,
  pixelId = root.body?.dataset.metaPixelId || '',
  storage = win.localStorage,
  pathname = win.location.pathname
} = {}) {
  if (!isMetaStorefront(pathname) || !isMetaPixelId(pixelId)) return null;
  const panel = root.getElementById('meta-pixel-consent');
  const accept = panel?.querySelector('[data-meta-accept]');
  const reject = panel?.querySelector('[data-meta-reject]');
  const manage = root.getElementById('meta-pixel-preferences');
  if (!panel || !accept || !reject || !manage) return null;

  const inline = root.getElementById('meta-inline-choice');
  let choice = readChoice(storage);
  // Do not cover the opening film or the initial commercial CTA.
  if (inline) {
    inline.hidden = true;
    const hero = root.querySelector('.hero');
    const header = root.querySelector('.header');
    const footer = root.querySelector('footer');
    const revealNotice = () => {
      if (choice !== null) {
        win.removeEventListener('scroll', revealNotice);
        win.removeEventListener('resize', revealNotice);
        return;
      }
      // The sticky header obscures the first pixels of the viewport.
      const visibleTop = Math.max(0, header?.getBoundingClientRect().bottom || 0);
      const immediate = root.body?.dataset.metaNotice === 'immediate';
      const openingVisible = !immediate && !!hero && hero.getBoundingClientRect().bottom > visibleTop + 1;
      const footerVisible = !immediate && !!footer && footer.getBoundingClientRect().top < win.innerHeight;
      inline.hidden = openingVisible || footerVisible;
    };
    win.addEventListener('scroll', revealNotice, {passive:true});
    win.addEventListener('resize', revealNotice, {passive:true});
    revealNotice();
  }
  let initialized = false;
  let active = false;
  manage.hidden = false;
  let pageViewed = false;
  let observer;
  let seen = new Set();
  let consentEpoch = 0;
  let maxScroll = 0;
  let pricingSeen = false, quoteSeen = false, contacted = false;
  const formats = new Set(['cinema','exclusivo','outros','experiencia','filme','interativo','digital','magic','signature','signature-experience','sob-medida']);
  const custom = (name, data = {}, key = name) => {
    if (!active || seen.has(key)) return;
    seen.add(key);
    win.fbq('trackSingleCustom', pixelId, 'Lumevia' + name, metaProductData(data));
  };
  const markPricing = () => { if (!active) return; pricingSeen = true; custom('PricingViewed'); };
  const markQuote = () => { if (!active) return; quoteSeen = true; custom('QuoteViewed'); };
  const sections = [['hero','HeroViewed'],['temas','ThemesViewed'],['trabalhos','PortfolioViewed'],['combos','CombosViewed'],['formatos','PricingViewed'],['como-funciona','ProcessViewed'],['duvidas','FAQViewed'],['orcamento','QuoteViewed']];
  function observeSections() {
    observer?.disconnect();
    if (typeof win.IntersectionObserver !== 'function') return;
    observer = new win.IntersectionObserver(entries => {
      if (!active || root.visibilityState === 'hidden') return;
      for (const e of entries) {
        if (!e.isIntersecting || e.intersectionRatio <= 0) continue;
        const section = sections.find(([id]) => id === e.target.id || (id === 'hero' && e.target.classList.contains('hero')));
        if (!section) continue;
        if (section[0] === 'formatos') markPricing();
        else if (section[0] === 'orcamento') markQuote();
        else custom(section[1]);
      }
    }, {rootMargin:'-48px 0px -48px 0px', threshold:0});
    for (const [id] of sections) { const el = root.getElementById(id) || (id === 'hero' ? root.querySelector('.hero') : null); if (el) observer.observe(el); }
  }

  function activate() {
    if (active) return;
    if (!initialized) {
      ensureMetaQueue(win, root);
      // Avoid inferred automatic event detection; never pass form contents or user data.
      win.fbq('set', 'autoConfig', false, pixelId);
      win.fbq('consent', 'grant');
      win.fbq('init', pixelId);
      initialized = true;
    } else {
      win.fbq('consent', 'grant');
    }
    active = true;
    consentEpoch++;
    scanFilms();
    for (const [video] of films) resetFilm(video);
    observeExamples();
    // trackSingle prevents sending this event to unrelated pixels on the page.
    if (!pageViewed) { win.fbq('trackSingle', pixelId, 'PageView', metaProductData()); pageViewed = true; }
    observeSections();
  }

  function choose(next) {
    choice = next;
    saveChoice(storage, next);
    if (next === 'granted') activate();
    else {
      active = false;
      observer?.disconnect();
      exampleObserver?.disconnect();
      maxScroll = 0;
      seen.clear();
      pricingSeen = quoteSeen = contacted = false;
      if (initialized) win.fbq('consent', 'revoke');
    }
    panel.hidden = true;
    if (inline) inline.hidden = true;
    manage.setAttribute('aria-expanded','false');
    if (panel.contains(root.activeElement)) manage.focus({preventScroll:true});
  }

  inline?.querySelector('[data-meta-inline-accept]')?.addEventListener('click', () => choose('granted'));
  inline?.querySelector('[data-meta-inline-reject]')?.addEventListener('click', () => choose('denied'));
  accept.addEventListener('click', () => choose('granted'));
  reject.addEventListener('click', () => choose('denied'));
  manage.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    manage.setAttribute('aria-expanded',String(!panel.hidden));
    if (!panel.hidden) {
      panel.scrollIntoView({block:'nearest'});
      accept.focus({preventScroll:true});
    }
  });

  root.addEventListener('click', event => {
    if (!active || event.defaultPrevented) return;
    const a = event.target?.closest?.('a');
    if (!a) return;
    const target = a.getAttribute('href');
    const anchors = new Set(['#topo','#trabalhos','#formatos','#combos','#temas','#como-funciona','#duvidas','#orcamento','#catalogo-completo']);
    if (anchors.has(target)) custom('NavigationClicked',{destination:target.slice(1)},'nav:'+target);
    const themes = {'Safári':'safari','Jardim encantado':'jardim','Dinossauros':'dinossauros','Estrelas e fantasia':'estrelas'};
    if (Object.prototype.hasOwnProperty.call(themes,a.dataset.theme)) custom('ThemeSelected',{theme:themes[a.dataset.theme]},'theme:'+themes[a.dataset.theme]);
    if (['infantil','casamento','quinze-anos','outra'].includes(a.dataset.occasion)) custom('OccasionSelected',{occasion:a.dataset.occasion},'occasion:'+a.dataset.occasion);
    if (a.id === 'whatsapp-contact' || a.id === 'whatsapp-direct' || a.id === 'instagram-contact' || ['whatsapp','instagram'].includes(a.dataset.contactChannel)) {
      // Contact means a click to a channel, NOT a received message or paid order.
      custom('QuoteClicked');
      const format = a.dataset.format;
      const source = a.dataset.combo ? 'combo' : a.closest('#catalogo-completo') ? 'catalog' : a.closest('#formatos') ? 'pricing' : 'portfolio';
      if (formats.has(a.dataset.combo)) custom('ComboContactClicked', {format:a.dataset.combo}, 'combo-contact:'+a.dataset.combo);
      if (formats.has(format)) { if (source !== 'portfolio') markPricing(); custom('FormatSelected', {format,source}, 'format:' + format + ':' + source); }
      contacted = true;
      const channel = a.id === 'instagram-contact' || a.dataset.contactChannel === 'instagram' ? 'instagram' : 'whatsapp';
      const placement = a.dataset.contactPlacement;
      if (a.dataset.example) custom('ThemeContactClicked',{film:a.dataset.example},'theme-contact:'+a.dataset.example);
      const example = exampleId(a);
      if (example) custom('ExampleContactClicked',{example,channel},'example-contact:'+example+':'+channel);
      if (['hero','header','quote','fallback','portfolio','pricing','catalog','occasion','theme','combo'].includes(placement)) custom('ContactPlacement', {channel,placement}, 'placement:' + placement);
      if (!seen.has('contact:' + channel)) {
        seen.add('contact:' + channel);
        win.fbq('trackSingle', pixelId, 'Contact', metaProductData());
        custom('ContactChannel', {channel}, 'channel:' + channel);
      }
      return;
    }
    if (a.getAttribute('href') === '#formatos') custom('PricingClicked');
    if (a.getAttribute('href') === '#orcamento') {
      custom('QuoteClicked');
      const format = a.dataset.format;
      if (formats.has(format)) {
        const source = a.closest('#catalogo-completo') ? 'catalog' : a.closest('#formatos') ? 'pricing' : 'portfolio';
        if (source !== 'portfolio') markPricing();
        custom('FormatSelected', {format,source}, 'format:' + format + ':' + source);
      }
    }
    if (a.id === 'hero-experiment') custom('DemoOpened');
    if (a.dataset.demo) custom('DemoOpened',{example:a.dataset.demo},'demo:'+a.dataset.demo);
  }, {capture: true});

  root.addEventListener('lumevia-combo-preview', event => {
    const {format,type} = event.detail || {};
    if (formats.has(format) && ['notice','digital','cinema','cinema-experience'].includes(type)) custom('ComboPreviewOpened',{format,type},'combo-preview:'+format+':'+type);
  });
  const catalog = root.getElementById('catalogo-completo');
  catalog?.addEventListener('toggle', () => { if (catalog.open) { markPricing(); custom('CatalogOpened'); } });
  const addons = catalog?.querySelector('.catalog-addons');
  addons?.addEventListener('toggle', () => { if (addons.open) { markPricing(); custom('AddonsOpened'); } });
  // Public, fixed content IDs only. Never send URLs, text, names, or invite details.
  const exampleIds = new Set(['sopro-na-vitrine','passagem-secreta','cha-revelacao','infantil-safari','invite-premiere']);
  const exampleId = node => {
    const el = node.closest?.('.showpiece,#invite-premiere');
    return el && exampleIds.has(el.id) ? el.id : null;
  };
  const films = new Map();
  let exampleObserver;
  function observeExamples() {
    if (typeof win.IntersectionObserver !== 'function') return;
    exampleObserver?.disconnect();
    exampleObserver = new win.IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && root.visibilityState !== 'hidden') {
          const example = entry.target.id;
          if (exampleIds.has(example)) custom('ExampleViewed',{example},'example-view:'+example);
        }
      }
    }, {threshold:0.15});
    for (const el of root.querySelectorAll('#trabalhos .showpiece')) if (exampleIds.has(el.id)) exampleObserver.observe(el);
  }
  function scrollDepth() {
    if (!active || root.visibilityState === 'hidden') return;
    const height = root.documentElement.scrollHeight - win.innerHeight;
    if (height <= 0) return;
    maxScroll = Math.max(maxScroll,Math.min(100,Math.round(100*win.scrollY/height)));
    for (const percent of [25,50,75,90,100]) if (maxScroll >= percent)
      custom('ScrollDepth',{percent},'scroll:'+percent);
  }
  win.addEventListener('scroll',scrollDepth,{passive:true});
  // Subtract previously played intervals at consent, so skipped or pre-consent
  // footage is not counted as newly watched. TimeRanges contains actual playback.
  function ranges(video) {
    const result = [];
    for (let i=0;i<video.played.length;i++) result.push([video.played.start(i),video.played.end(i)]);
    return result;
  }
  function watched(video, baseline) {
    let total = 0;
    for (const [start,end] of ranges(video)) {
      let seconds = end-start;
      for (const [a,b] of baseline) seconds -= Math.max(0,Math.min(end,b)-Math.max(start,a));
      total += Math.max(0,seconds);
    }
    return total;
  }
  function resetFilm(video) {
    const state=films.get(video);
    state.baseline=ranges(video);
    state.epoch=consentEpoch;
    state.started=false;
    state.ended=false;
    state.percent=0;
  }
  function filmData(video,state) {
    const duration=video.duration;
    const percent=Number.isFinite(duration)&&duration>0 ? Math.min(100,Math.floor(watched(video,state.baseline)/duration*100)) : 0;
    state.percent=Math.max(state.percent,percent);
    return {film:state.film,placement:state.placement,percent:state.percent,position_seconds:Math.max(0,Math.round(video.currentTime||0))};
  }
  function startFilm(video,state) {
    if (!active || state.epoch!==consentEpoch || state.started) return;
    state.started=true;
    custom('FilmStarted',{film:state.film,placement:state.placement},'film-start:'+state.key);
  }
  function progressFilm(video,state) {
    if (!active || state.epoch!==consentEpoch || !state.started || root.visibilityState==='hidden') return;
    const data=filmData(video,state);
    for (const percent of [25,50,75,90]) if (data.percent>=percent)
      custom('FilmProgress',{film:state.film,placement:state.placement,percent},'film-progress:'+state.key+':'+percent);
  }
  function bindFilm(video,film,placement) {
    if (!video || films.has(video)) return;
    const state={film,placement,key:film+':'+placement};
    films.set(video,state);
    resetFilm(video);
    video.addEventListener('playing',()=>startFilm(video,state));
    video.addEventListener('timeupdate',()=>{
      if (!active) return;
      if (!video.paused && !video.seeking) startFilm(video,state);
      progressFilm(video,state);
      // Looping films never fire "ended", so completion comes from the watched time.
      if (video.loop && state.started && state.percent>=98) custom('FilmCompleted',{film,placement,percent:100},'film-complete:'+state.key);
    });
    video.addEventListener('pause',()=>{
      if (!active || !state.started || video.ended || state.ended) return;
      progressFilm(video,state);
      custom('FilmPaused',filmData(video,state),'film-pause:'+state.key);
    });
    video.addEventListener('ended',()=>{
      if (!active || !state.started) return;
      progressFilm(video,state);
      state.ended=true;
      const data=filmData(video,state);
      custom('FilmReachedEnd',data,'film-end:'+state.key);
      // Allow a small tolerance for browser media timing, not a jump to the end.
      if (data.percent>=98) {
        custom('FilmProgress',{film,placement,percent:100},'film-progress:'+state.key+':100');
        custom('FilmCompleted',{film,placement,percent:100},'film-complete:'+state.key);
      }
    });
    video.addEventListener('error',()=>custom('FilmError',{film,placement},'film-error:'+state.key));
  }
  function scanFilms() {
    for (const video of root.querySelectorAll('video[data-film]')) bindFilm(video,video.dataset.film,video.dataset.placement);
    bindFilm(root.getElementById('teaser'),'sopro-lia','hero');
    bindFilm(root.querySelector('#combo-demo video'),'trenzinho-lia','combo');
    bindFilm(root.querySelector('#cha-revelacao video'),'cha-revelacao','portfolio');
    bindFilm(root.querySelector('#infantil-safari video'),'infantil-safari','portfolio');
    for (const [selector,film,placement] of [
      ['#sopro-na-vitrine lia-convite','sopro-lia','portfolio'],
      ['#invite-premiere lia-convite','sopro-lia','demo'],
      ['#passagem-secreta miguel-convite','passagem-secreta','portfolio']
    ]) bindFilm(root.querySelector(selector)?.shadowRoot?.querySelector('video'),film,placement);
  }
  // Modal shadow roots are created on demand; bind after their trigger executes.
  root.addEventListener('click',()=>{if(active)queueMicrotask(scanFilms);},{capture:true});
  root.addEventListener('lumevia-play',event=>{
    if (!active) return;
    scanFilms();
    const video=event.detail, state=films.get(video);
    if(state) startFilm(video,state);
  });
  root.addEventListener('lumevia-reveal-complete',event=>{
    const example=event.detail?.example;
    if(exampleIds.has(example)) custom('RevealCompleted',{example},'reveal:'+example);
  });
  // Closing a demo or leaving the page is a best-effort abandonment signal.
  function finishUncompleted(placement) {
    if(!active) return;
    for(const [video,state] of films) {
      if(!state.started||state.ended||(placement&&state.placement!==placement)) continue;
      const data=filmData(video,state);
      custom('FilmAbandoned',data,'film-abandoned:'+state.key);
    }
  }
  root.getElementById('invite-premiere')?.addEventListener('close',()=>finishUncompleted('demo'));
  root.getElementById('combo-demo')?.addEventListener('close',()=>finishUncompleted('combo'));
  win.addEventListener('pagehide',event=>{if(!event.persisted)finishUncompleted();});
  for (const details of root.querySelectorAll('#duvidas details,#como-funciona details')) {
    const index=Array.from(root.querySelectorAll('#duvidas details,#como-funciona details')).indexOf(details)+1;
    details.addEventListener('toggle',()=>{if(details.open)custom('FAQOpened',{question:index},'faq:'+index);});
  }
  // Best-effort exit signal: only send on actual pagehide, not when switching tabs.
  // A session with Contact is never reported as abandoned.
  win.addEventListener('pagehide', event => {
    if (!active || contacted || event.persisted) return;
    if (quoteSeen) custom('QuoteAbandoned', {stage:'viewed'});
    else if (pricingSeen) custom('PricingAbandoned');
  });

  panel.hidden = true;
  manage.setAttribute('aria-expanded','false');
  if (choice === 'granted') activate();
  return { get choice() { return choice; }, get active() { return active; }, choose };
}

if (typeof document !== 'undefined') mountMetaPixel();
