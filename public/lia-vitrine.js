import { insertStyledInvite } from '/estilo-convite.js';
import { mountLia } from './c/sopro-da-lia/convite.js?v=14';

const experience = document.createElement('template');
experience.innerHTML = `<link rel="stylesheet" href="/c/sopro-da-lia/convite.css?v=11"><style>
:host{display:block;color:var(--cream);font:16px/1.4 Manrope,system-ui,sans-serif;--gold:#e8cf9f;--ivory:#fff4de}
.embedded{background:transparent}
.lia-layout.embedded{width:100%;padding:0}
.embedded .actions:not(:has(button:not([hidden]))){display:none}
.scene{container-type:inline-size}
.party-copy{inset:10% auto auto 6%;max-width:64%}
.party h1{font-size:clamp(27px,9cqw,65px)}
.party .when,.party .venue{font-size:clamp(.75rem,2.9cqw,1rem)}
:host([featured]) .actions{padding-inline:clamp(15px,3vw,27px)}
:host([featured]) #skip{background:#2b2226;border-color:#b396717d;border-radius:99px}
</style>
<div class="lia-layout">
  <div id="scene" class="scene">
    <button type="button" class="gold" id="start">Assistir ao filme</button>
    <img class="frame" id="garden" src="/c/sopro-da-lia/media/jardim.webp" alt="">
    <section class="party" id="party" aria-hidden="true" aria-labelledby="party-title">
      <div class="party-copy">
        <h1 id="party-title" tabindex="-1">Lia <em>faz 2</em></h1>
        <div class="party-meta">
          <p class="when"><time datetime="2027-05-22T15:00"><span class="date-long">22 de maio de 2027</span><span class="date-short">22 mai 2027</span><span class="date-dot" aria-hidden="true"></span> às 15h</time></p>
          <p class="venue">Estação do Jardim</p>
        </div>
      </div>
    </section>
    <video id="film" class="frame" hidden preload="none" playsinline aria-label="O elefantinho sopra a vela e a fumaça cobre a cena"></video>
    <img id="opening-poster" class="frame" alt="">
    <p id="playback-status" role="status" hidden></p>
    <button type="button" id="pause-film" hidden>Pausar filme</button>
    <canvas id="smoke" class="frame" aria-hidden="true" hidden></canvas>
    <div id="hint" class="hint" hidden aria-hidden="true">
      <span class="hint-track"></span>
      <p>Passe o dedo para revelar</p>
    </div>
  </div>
  <div id="actions" class="actions">
    <span>Evento fictício</span>
    <div>
      <button type="button" id="skip" hidden>Revelar sem gesto</button>
      <button type="button" id="replay" hidden>Ver novamente</button>
    </div>
  </div>
  <p class="announcement" id="announcement" aria-live="polite"></p>
</div>`;

function setup(host, options) {
  const root = host.attachShadow({ mode: 'open' });
  insertStyledInvite(root, experience);
  root.getElementById('opening-poster').src = '/c/sopro-da-lia/media/capa.webp';
  return mountLia(root, options);
}

const premiere = document.querySelector('#invite-premiere');
const feature = premiere?.querySelector('lia-convite');
for (const host of document.querySelectorAll('lia-convite')) {
  if (host !== feature) setup(host);
}

if (feature && typeof premiere.showModal === 'function') {
  const trigger = document.querySelector('#hero-experiment');
  const next = premiere.querySelector('.premiere-next');
  const contact = next.querySelector('a');
  const defaultHref = contact.href;
  let demo;
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    contact.href = trigger.dataset.comboHref || defaultHref;
    if (trigger.dataset.comboHref) { contact.dataset.combo = 'interativo'; contact.dataset.contactPlacement = 'combo'; contact.textContent = 'Quero este combo no WhatsApp'; }
    else { delete contact.dataset.combo; contact.dataset.contactPlacement = 'portfolio'; contact.textContent = 'Quero um convite assim'; }
    demo ||= setup(feature, {
      coverage: .37,
      onReveal: () => { next.querySelector('p').textContent = 'Agora imagine a revelação com o tema da sua festa.'; },
      onStart: () => { next.querySelector('p').textContent = 'Imagine essa experiência com o tema da sua festa.'; }
    });
    document.querySelector('#teaser')?.pause();
    premiere.returnValue = '';
    premiere.showModal();
    demo.play();
  });
  premiere.addEventListener('close', () => {
    if (premiere.open) return;
    demo?.cancel();
    if (premiere.returnValue === 'contato') trigger.focus({ preventScroll: true });
  });
  next.querySelector('a').addEventListener('click', () => premiere.close('contato'), { capture: true });
}
