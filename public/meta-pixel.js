// Meta Pixel for the Lumévia commercial homepage only.
// No Meta script, noscript image, or event is loaded before explicit marketing consent.
// An empty ID is deliberately inert until the business supplies its actual Pixel ID.
export const META_CONSENT_KEY = 'lumevia-meta-pixel-consent-v2';
export const isMetaPixelId = value => typeof value === 'string' && /^\d{8,20}$/.test(value);
export const isMetaStorefront = pathname => pathname === '/';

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
      const openingVisible = !!hero && hero.getBoundingClientRect().bottom > visibleTop + 1;
      const footerVisible = !!footer && footer.getBoundingClientRect().top < win.innerHeight;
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
  let pricingSeen = false, quoteSeen = false, contacted = false;
  const formats = new Set(['filme','interativo','digital','magic','signature','signature-experience','sob-medida']);
  const custom = (name, data = {}, key = name) => {
    if (!active || seen.has(key)) return;
    seen.add(key);
    win.fbq('trackSingleCustom', pixelId, 'Lumevia' + name, data);
  };
  const markPricing = () => { if (!active) return; pricingSeen = true; custom('PricingViewed'); };
  const markQuote = () => { if (!active) return; quoteSeen = true; custom('QuoteViewed'); };
  const sections = [['trabalhos','PortfolioViewed'],['combos','CombosViewed'],['formatos','PricingViewed'],['como-funciona','ProcessViewed'],['duvidas','FAQViewed'],['orcamento','QuoteViewed']];
  function observeSections() {
    observer?.disconnect();
    if (typeof win.IntersectionObserver !== 'function') return;
    observer = new win.IntersectionObserver(entries => {
      if (!active || root.visibilityState === 'hidden') return;
      for (const e of entries) {
        if (!e.isIntersecting || e.intersectionRatio <= 0) continue;
        const section = sections.find(([id]) => id === e.target.id);
        if (!section) continue;
        if (section[0] === 'formatos') markPricing();
        else if (section[0] === 'orcamento') markQuote();
        else custom(section[1]);
      }
    }, {rootMargin:'-48px 0px -48px 0px', threshold:0});
    for (const [id] of sections) { const el = root.getElementById(id); if (el) observer.observe(el); }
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
    // trackSingle prevents sending this event to unrelated pixels on the page.
    if (!pageViewed) { win.fbq('trackSingle', pixelId, 'PageView'); pageViewed = true; }
    observeSections();
  }

  function choose(next) {
    choice = next;
    saveChoice(storage, next);
    if (next === 'granted') activate();
    else {
      active = false;
      observer?.disconnect();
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
      if (['hero','header','quote','fallback','portfolio','pricing','catalog','occasion','theme','combo'].includes(placement)) custom('ContactPlacement', {channel,placement}, 'placement:' + placement);
      if (!seen.has('contact:' + channel)) {
        seen.add('contact:' + channel);
        win.fbq('trackSingle', pixelId, 'Contact');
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
  }, {capture: true});

  root.addEventListener('lumevia-combo-preview', event => {
    const {format,type} = event.detail || {};
    if (formats.has(format) && ['notice','digital','cinema','cinema-experience'].includes(type)) custom('ComboPreviewOpened',{format,type},'combo-preview:'+format+':'+type);
  });
  const catalog = root.getElementById('catalogo-completo');
  catalog?.addEventListener('toggle', () => { if (catalog.open) { markPricing(); custom('CatalogOpened'); } });
  const addons = catalog?.querySelector('.catalog-addons');
  addons?.addEventListener('toggle', () => { if (addons.open) { markPricing(); custom('AddonsOpened'); } });
  const instrumented = new WeakSet();
  function bindFilm(video) {
    if (!video || typeof video.addEventListener !== 'function' || instrumented.has(video)) return;
    instrumented.add(video);
    video.addEventListener('playing', () => custom('FilmStarted'));
    video.addEventListener('ended', () => custom('FilmCompleted'));
  }
  root.querySelectorAll('[data-inline-film] video').forEach(bindFilm);
  root.addEventListener('lumevia-play', event => {
    if (!active) return;
    custom('FilmStarted');
    bindFilm(event.detail);
  });
  root.addEventListener('lumevia-reveal-complete', () => custom('RevealCompleted'));
  const teaser = root.getElementById('teaser');
  root.getElementById('teaser-control')?.addEventListener('click', () => {
    if (active && teaser?.paused) bindFilm(teaser);
  }, {capture:true});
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
