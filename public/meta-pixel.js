// Meta Pixel for the Lumévia commercial homepage only.
// No Meta script, noscript image, or event is loaded before explicit marketing consent.
// An empty ID is deliberately inert until the business supplies its actual Pixel ID.
export const META_CONSENT_KEY = 'lumevia-meta-pixel-consent-v1';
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

  let choice = readChoice(storage);
  let initialized = false;
  let active = false;
  manage.hidden = false;

  function activate() {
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
    win.fbq('trackSingle', pixelId, 'PageView');
  }

  function choose(next) {
    choice = next;
    saveChoice(storage, next);
    if (next === 'granted') activate();
    else {
      active = false;
      if (initialized) win.fbq('consent', 'revoke');
    }
    panel.hidden = true;
  }

  accept.addEventListener('click', () => choose('granted'));
  reject.addEventListener('click', () => choose('denied'));
  manage.addEventListener('click', () => {
    panel.hidden = false;
    panel.scrollIntoView({behavior: 'instant', block: 'center'});
    accept.focus();
  });

  root.addEventListener('click', event => {
    if (!active || event.defaultPrevented) return;
    const a = event.target?.closest?.('a');
    if (!a) return;
    if (a.id === 'whatsapp-contact' || a.id === 'instagram-contact') {
      // Contact means a click to a channel, NOT a received message or paid order.
      win.fbq('trackSingle', pixelId, 'Contact');
    }
  }, {capture: true});

  panel.hidden = choice !== null;
  if (choice === 'granted') activate();
  return { get choice() { return choice; }, get active() { return active; }, choose };
}

if (typeof document !== 'undefined') mountMetaPixel();
