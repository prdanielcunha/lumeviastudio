import { insertStyledInvite } from '/estilo-convite.js';
import { bindOpening } from '/reproducao-convite.js?v=5';

export const passagemMovieUrl = '/assets/vitrine/passagem-secreta-miguel-v2.mp4';
const template = document.createElement('template');
template.innerHTML = `<link rel="stylesheet" href="/c/passagem-secreta/convite.css?v=5">
  <section class="stage" aria-label="Convite interativo de aniversário">
    <video controls playsinline preload="none" aria-hidden="true" poster="/c/passagem-secreta/abertura.jpg" src="${passagemMovieUrl}" aria-label="Filme de abertura do convite"></video>
    <article class="invitation" aria-hidden="true">
      <div class="invite-title">
        <p class="occasion">Aniversário</p>
        <h1 tabindex="-1">Miguel</h1>
        <p class="age">7 anos</p>
      </div>
      <div class="invite-footer">
        <div class="invite-details">
          <p class="info">20 de dezembro <span aria-hidden="true">·</span> 16h</p>
          <p class="venue">Salão dos Encantos</p>
        </div>
        <nav class="invite-menu" aria-label="Informações e ações da festa" inert>
          <button type="button" data-panel="evento" aria-haspopup="dialog">
            <span class="menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="3"/><path d="M8 4v4m8-4v4M4 11h16m-12 4h3m2 0h3"/></svg></span>Evento
          </button>
          <button type="button" data-panel="local" aria-haspopup="dialog">
            <span class="menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></svg></span>Local
          </button>
          <button type="button" data-panel="presentes" aria-haspopup="dialog">
            <span class="menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 11h14v9H5zM4 7h16v4H4zm8 0v13m0-13H9a2 2 0 1 1 2-2l1 2Zm0 0h3a2 2 0 1 0-2-2l-1 2Z"/></svg></span>Presentes
          </button>
          <button type="button" data-panel="presenca" aria-haspopup="dialog">
            <span class="menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="m8.5 12 2.4 2.5 4.6-5"/></svg></span>Presença
          </button>
        </nav>
      </div>
    </article>
    <div class="playback-options">
      <button part="abertura" id="watch" type="button">Assistir ao filme do Miguel</button>
      <p id="playback-status" role="status" hidden></p>
    </div>
    <button id="sound" type="button" hidden>Ativar som</button>
    <img class="still" src="/c/passagem-secreta/quadro-passagem.webp" alt="" hidden>
    <canvas class="cover" width="512" height="910" aria-hidden="true"></canvas>
    <div class="hint" hidden>
      <span class="gesture-indicator" aria-hidden="true"></span>
      <span class="hint-label">Passe o dedo para revelar</span>
      <progress class="reveal-progress" max="100" value="0" aria-label="Progresso da revelação"></progress>
    </div>
  </section>
  <div class="actions" hidden>
    <button id="skip" type="button">Revelar sem gesto</button>
    <button id="replay" type="button" hidden>Ver novamente</button>
  </div>
  <dialog class="invite-sheet" aria-labelledby="sheet-title">
    <form class="sheet-close" method="dialog">
      <button type="submit" aria-label="Fechar" autofocus>×</button>
    </form>
    <h2 id="sheet-title"></h2>
    <div class="sheet-body"></div>
  </dialog>
  <template id="panel-evento" data-title="O aniversário">
    <p class="sheet-lead">Miguel faz 7 anos!</p>
    <p>20 de dezembro, às 16h.<br>Salão dos Encantos</p>
  </template>
  <template id="panel-local" data-title="Local da festa">
    <p class="sheet-lead">Salão dos Encantos</p>
    <p>O salão é fictício. Nesta demonstração, o mapa abre a cidade de Curitiba.</p>
    <a class="map-link" href="https://www.google.com/maps/search/?api=1&amp;query=Curitiba%2C%20Paran%C3%A1" target="_blank" rel="noopener noreferrer">Abrir mapa de exemplo <span aria-hidden="true">↗</span></a>
  </template>
  <template id="panel-presentes" data-title="Presentes">
    <p class="sheet-lead">Sua presença já é um presente.</p>
    <p>Se quiser levar um mimo, escolha algo que o Miguel possa usar para brincar e criar.</p>
  </template>
  <template id="panel-presenca" data-title="Confirmar presença">
    <p>Você vem comemorar com o Miguel? Esta é uma demonstração. Sua resposta fica nesta página.</p>
    <div class="rsvp-options">
      <button type="button" data-rsvp="yes" aria-pressed="false">Vou à festa</button>
      <button type="button" data-rsvp="no" aria-pressed="false">Não poderei ir</button>
    </div>
    <p class="rsvp-status" role="status"></p>
  </template>
`;

function mountConvite(root, config) {
  const stage = root.querySelector('.stage');
  const video = stage.querySelector('video');
  const replay = root.querySelector('#replay');
  const watch = root.querySelector('#watch');
  const sound = root.querySelector('#sound');
  if (config) watch.textContent = 'Assistir ao filme';
  const openingLabel = watch.textContent;
  const skip = root.querySelector('#skip');
  const actions = root.querySelector('.actions');
  const playbackStatus = root.querySelector('#playback-status');
  const invitation = stage.querySelector('.invitation');
  const menu = invitation.querySelector('.invite-menu');
  const sheet = root.querySelector('.invite-sheet');
  const sheetTitle = sheet.querySelector('#sheet-title');
  const sheetBody = sheet.querySelector('.sheet-body');
  const cover = stage.querySelector('.cover');
  const still = stage.querySelector('.still');
  const hint = stage.querySelector('.hint');
  const hintLabel = hint.querySelector('.hint-label');
  const progress = hint.querySelector('progress');
  const revealThreshold = .54;
  const ctx = cover.getContext('2d', {willReadFrequently:true});
  const width = cover.width;
  const height = cover.height;
  let state = 'opening';
  let pointer = null;
  let last;
  let lastCheck = 0;
  let menuTrigger;
  let rsvp;

  if (config) {
    stage.querySelector('h1').textContent = config.name;
    stage.querySelector('.age').textContent = config.age;
    stage.querySelector('.info').textContent = config.date;
    stage.querySelector('.venue').textContent = config.venue;
    if (config.art) invitation.style.backgroundImage = `url("${CSS.escape(config.art)}")`;
    const event = root.getElementById('panel-evento').content;
    event.querySelector('.sheet-lead').textContent = [config.name,config.age].filter(Boolean).join(' · ');
    event.querySelector('p:last-child').textContent = [config.date,config.venue].join(' · ');
    const local = root.getElementById('panel-local').content;
    local.querySelector('.sheet-lead').textContent = config.venue;
    local.querySelector('p:nth-child(2)').textContent = config.address || 'Endereço a confirmar.';
    const map = local.querySelector('a');
    map.hidden = !config.address;
    if (config.address) {
      map.textContent = 'Abrir no Google Maps';
      map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(config.address);
    }
    root.getElementById('panel-presentes').content.querySelector('p:last-child').textContent =
      config.gifts || 'Presentes são opcionais.';
  }

  function updateRsvp() {
    for (const button of sheetBody.querySelectorAll('[data-rsvp]')) {
      button.setAttribute('aria-pressed', String(rsvp === button.dataset.rsvp));
    }
    sheetBody.querySelector('.rsvp-status').textContent =
      rsvp === 'yes' ? 'Presença confirmada nesta demonstração.' : 'Ausência registrada nesta demonstração.';
  }

  menu.addEventListener('click', event => {
    const trigger = event.target.closest('[data-panel]');
    if (!trigger || state !== 'revealed' || sheet.open) return;
    if (trigger.dataset.panel === 'presenca' && config?.onRsvp) {
      config.onRsvp(trigger);
      return;
    }
    const panel = root.getElementById(`panel-${trigger.dataset.panel}`);
    menuTrigger = trigger;
    sheetTitle.textContent = panel.dataset.title;
    sheetBody.replaceChildren(panel.content.cloneNode(true));
    if (trigger.dataset.panel === 'presenca' && rsvp) updateRsvp();
    sheet.showModal();
  });
  sheetBody.addEventListener('click', event => {
    const button = event.target.closest('[data-rsvp]');
    if (!button) return;
    rsvp = button.dataset.rsvp;
    updateRsvp();
  });
  sheet.addEventListener('click', event => {
    if (event.target !== sheet) return;
    const {left, right, top, bottom} = sheet.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) sheet.close();
  });
  sheet.addEventListener('close', () => menuTrigger?.focus({preventScroll:true}));


  function beginReveal() {
    state = 'interactive';
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    try {
      ctx.drawImage(still.complete && still.naturalWidth ? still : video, 0, 0, width, height);
      cover.classList.add('active');
    } catch {
      still.hidden = false;
    }
    stage.classList.add('revealing');
    video.hidden = true;
    sound.hidden = true;
    actions.hidden = false;
    playbackStatus.hidden = true;
    skip.hidden = false;
    progress.value = 0;
    hintLabel.textContent = 'Passe o dedo para revelar';
    hint.hidden = !cover.classList.contains('active');
  }

  function finishReveal(focus = false) {
    if (state !== 'interactive') return;
    state = 'revealed';
    if(location.pathname==='/')document.dispatchEvent(new CustomEvent('lumevia-reveal-complete',{detail:{example:'passagem-secreta'}}));
    if (pointer !== null && cover.hasPointerCapture(pointer)) cover.releasePointerCapture(pointer);
    pointer = null;
    last = null;
    cover.classList.remove('active');
    hint.hidden = true;
    still.hidden = true;
    invitation.removeAttribute('aria-hidden');
    invitation.classList.add('is-revealed');
    menu.inert = false;
    skip.hidden = true;
    replay.hidden = false;
    if (focus) invitation.querySelector('h1').focus({preventScroll:true});
  }

  function erase(x, y) {
    const radius = 95;
    const gradient = ctx.createRadialGradient(x, y, radius * .54, x, y, radius);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(1, '#0000');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function sweep(event) {
    const rect = cover.getBoundingClientRect();
    const x = (event.clientX - rect.left) * width / rect.width;
    const y = (event.clientY - rect.top) * height / rect.height;
    const from = last || {x,y};
    const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 12));
    for (let i = 1; i <= steps; i++) erase(from.x + (x-from.x)*i/steps, from.y + (y-from.y)*i/steps);
    last = {x,y};
    hintLabel.textContent = 'Continue passando o dedo';
    if (performance.now() - lastCheck < 65) return;
    lastCheck = performance.now();
    const pixels = ctx.getImageData(0,0,width,height).data;
    let erased = 0;
    let total = 0;
    for (let row = 20; row < height; row += 25) {
      for (let col = 12; col < width; col += 25) {
        total++;
        if (pixels[(row * width + col) * 4 + 3] < 90) erased++;
      }
    }
    const revealed = erased / total / revealThreshold;
    progress.value = Math.min(100, Math.round(revealed * 100));
    if (revealed >= 1) finishReveal();
  }
  cover.addEventListener('pointerdown', event => {
    if (state !== 'interactive' || pointer !== null) return;
    pointer = event.pointerId;
    cover.setPointerCapture(pointer);
    sweep(event);
  });
  cover.addEventListener('pointermove', event => { if (event.pointerId === pointer) sweep(event); });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    cover.addEventListener(name, event => {
      if (event.pointerId === pointer) { pointer = null; last = null; }
    });
  }
  skip.addEventListener('click', () => finishReveal(true));
  const playback = bindOpening(video, {
    source: passagemMovieUrl,
    fallback: `${passagemMovieUrl}?replay=1`,
    onState(next, advanced) {
      if (next === 'finished') return;
      const visible = next === 'playing' || (advanced && ['loading', 'paused'].includes(next));
      stage.classList.toggle('show-video', visible);
      sound.hidden = !visible || !video.muted;
      video.setAttribute('aria-hidden', String(!visible));
      const busy = next === 'loading';
      watch.hidden = visible || busy;
      watch.textContent = next === 'error' ? 'Tentar de novo' : openingLabel;
      playbackStatus.textContent = busy && !visible ? 'Carregando o filme…'
        : next === 'error' ? 'O filme não carregou. Tente novamente.' : '';
      playbackStatus.hidden = !playbackStatus.textContent;
    },
    onFinish: beginReveal
  });
  watch.addEventListener('click', () => {
    video.muted = false;
    playback.start();
  });
  sound.addEventListener('click', () => {
    video.muted = false;
    if (video.paused) playback.toggle();
  });
  video.addEventListener('volumechange', () => {
    sound.hidden = video.hidden || !stage.classList.contains('show-video') || !video.muted;
  });

  function preparePlayback() {
    state = 'opening';
    pointer = null;
    last = null;
    lastCheck = 0;
    stage.classList.remove('revealing');
    invitation.setAttribute('aria-hidden','true');
    invitation.classList.remove('is-revealed');
    menu.inert = true;
    cover.classList.remove('active');
    still.hidden = true;
    hint.hidden = true;
    actions.hidden = true;
    replay.hidden = true;
    video.hidden = false;
  }
  replay.addEventListener('click', () => {
    preparePlayback();
    video.muted = false;
    playback.start();
  });
}

customElements.define('miguel-convite', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({mode:'open'});
    insertStyledInvite(root, template);
    mountConvite(root, this.inviteConfig);
  }
});
