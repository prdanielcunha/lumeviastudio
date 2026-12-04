import { bindOpening } from '/reproducao-convite.js?v=3';

const movieUrl = '/assets/vitrine/passagem-secreta-miguel.mp4';
const template = document.createElement('template');
template.innerHTML = `<link rel="stylesheet" href="/c/passagem-secreta/convite.css?v=3">
  <section class="stage" aria-label="Convite interativo de aniversário">
    <video playsinline preload="none" aria-hidden="true" poster="/c/passagem-secreta/abertura.jpg" src="${movieUrl}" aria-label="Filme de abertura do convite"></video>
    <article class="invitation" aria-hidden="true">
      <div class="invite-title">
        <p class="occasion">Aniversário</p>
        <h1 tabindex="-1">Miguel</h1>
        <p class="age">7 anos</p>
      </div>
      <div class="invite-details">
        <p class="info">20 de dezembro <span aria-hidden="true">·</span> 16h</p>
        <p class="venue">Salão dos Encantos</p>
      </div>
    </article>
    <div class="playback-options">
      <button id="watch" type="button">Assistir ao filme do Miguel</button>
      <p id="playback-status" role="status" hidden></p>
    </div>
    <button id="sound" type="button" hidden>Ativar som</button>
    <img class="still" src="/c/passagem-secreta/quadro-passagem.webp" alt="" hidden>
    <canvas class="cover" width="512" height="910" aria-hidden="true"></canvas>
    <p class="hint" hidden>Passe o dedo para revelar</p>
  </section>
  <div class="actions" hidden>
    <button id="skip" type="button">Revelar sem gesto</button>
    <button id="replay" type="button" hidden>Ver novamente</button>
  </div>
`;

function mountConvite(root) {
  const stage = root.querySelector('.stage');
  const video = stage.querySelector('video');
  const replay = root.querySelector('#replay');
  const watch = root.querySelector('#watch');
  const sound = root.querySelector('#sound');
  const skip = root.querySelector('#skip');
  const actions = root.querySelector('.actions');
  const playbackStatus = root.querySelector('#playback-status');
  const invitation = stage.querySelector('.invitation');
  const cover = stage.querySelector('.cover');
  const still = stage.querySelector('.still');
  const hint = stage.querySelector('.hint');
  const ctx = cover.getContext('2d', {willReadFrequently:true});
  const width = cover.width;
  const height = cover.height;
  let state = 'opening';
  let pointer = null;
  let last;
  let lastCheck = 0;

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
    hint.hidden = !cover.classList.contains('active');
  }

  function finishReveal(focus = false) {
    if (state !== 'interactive') return;
    state = 'revealed';
    if (pointer !== null && cover.hasPointerCapture(pointer)) cover.releasePointerCapture(pointer);
    pointer = null;
    last = null;
    cover.classList.remove('active');
    hint.hidden = true;
    still.hidden = true;
    invitation.removeAttribute('aria-hidden');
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
    hint.hidden = true;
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
    if (erased / total >= .54) finishReveal();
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
    source: movieUrl,
    async fallback() {
      const controller = new AbortController();
      const deadline = setTimeout(() => controller.abort(), 18000);
      try {
        const response = await fetch(movieUrl, {cache:'reload', signal:controller.signal});
        if (response.status !== 200 || !response.headers.get('content-type')?.startsWith('video/mp4')) {
          throw new Error('Filme indisponível');
        }
        return URL.createObjectURL(await response.blob());
      } finally {
        clearTimeout(deadline);
      }
    },
    onState(next, advanced) {
      if (next === 'finished') return;
      const visible = next === 'playing' || (advanced && ['loading', 'paused'].includes(next));
      stage.classList.toggle('show-video', visible);
      video.controls = visible;
      sound.hidden = !visible || !video.muted;
      video.setAttribute('aria-hidden', String(!visible));
      const busy = ['loading', 'recovering'].includes(next);
      watch.hidden = visible || busy;
      watch.textContent = next === 'error' ? 'Tentar de novo' : 'Assistir ao filme do Miguel';
      playbackStatus.textContent = busy && !visible ? 'Carregando o filme…' : '';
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
    root.append(template.content.cloneNode(true));
    mountConvite(root);
  }
});
