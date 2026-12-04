const template = document.createElement('template');
template.innerHTML = "<link rel=\"stylesheet\" href=\"/c/passagem-secreta/convite.css\">\n  <section class=\"stage\" aria-label=\"Convite interativo de aniversário\">\n    <video controls playsinline preload=\"none\" poster=\"/c/passagem-secreta/abertura.jpg\" src=\"/c/passagem-secreta/filme.mp4\" aria-label=\"Filme de abertura do convite\"></video>\n    <article class=\"invitation\" aria-hidden=\"true\">\n      <div class=\"invite-title\">\n        <p class=\"occasion\">Aniversário</p>\n        <h1 tabindex=\"-1\">Miguel</h1>\n        <p class=\"age\">7 anos</p>\n      </div>\n      <div class=\"invite-details\">\n        <p class=\"info\">20 de dezembro <span aria-hidden=\"true\">·</span> 16h</p>\n        <p class=\"venue\">Salão dos Encantos</p>\n      </div>\n    </article>\n    <button id=\"watch\" type=\"button\" hidden>Assistir ao filme do Miguel</button>\n    <img class=\"still\" src=\"/c/passagem-secreta/quadro-passagem.webp\" alt=\"\" hidden>\n    <canvas class=\"cover\" width=\"512\" height=\"910\" aria-hidden=\"true\"></canvas>\n    <p class=\"hint\" hidden>Passe o dedo para revelar</p>\n  </section>\n  <div class=\"actions\" hidden>\n    <button id=\"skip\" type=\"button\">Revelar sem gesto</button>\n    <button id=\"replay\" type=\"button\" hidden>Ver novamente</button>\n  </div>\n  <section class=\"playback-options\" aria-label=\"Carregamento do filme\">\n    <button id=\"retry\" type=\"button\" hidden>Carregar o filme de outro jeito</button>\n    <p id=\"playback-status\" role=\"status\" hidden></p>\n  </section>\n";

function mountConvite(root) {
  const stage = root.querySelector('.stage');
  const video = stage.querySelector('video');
  const replay = root.querySelector('#replay');
  const watch = root.querySelector('#watch');
  const skip = root.querySelector('#skip');
  const actions = root.querySelector('.actions');
  const retry = root.querySelector('#retry');
  const playbackStatus = root.querySelector('#playback-status');
  const movieUrl = video.getAttribute('src');
  let blobUrl;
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
    actions.hidden = false;
    retry.hidden = true;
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
  video.addEventListener('ended', () => { if (state === 'video') beginReveal(); });
  function showPlaybackStatus(message) {
    playbackStatus.textContent = message;
    playbackStatus.hidden = !message;
  }
  function onPlaybackError() {
    state = 'opening';
    showPlaybackStatus('O player não conseguiu carregar o filme. Use o botão para baixar o vídeo inteiro antes de reproduzir.');
  }
  retry.hidden = false;
  watch.hidden = false;
  watch.addEventListener('click', async () => {
    watch.hidden = true;
    try { await video.play(); } catch { onPlaybackError(); }
  });
  retry.addEventListener('click', async () => {
    if (blobUrl) {
      try { await video.play(); } catch { onPlaybackError(); }
      return;
    }
    retry.disabled = true;
    showPlaybackStatus('Carregando o filme completo…');
    try {
      const response = await fetch(movieUrl, {credentials:'same-origin', cache:'no-store', signal:AbortSignal.timeout(20000)});
      if (!response.ok || response.status === 206) throw new Error('Filme incompleto');
      const bytes = await response.arrayBuffer();
      const fileType = new TextDecoder().decode(bytes.slice(4,8));
      if (fileType !== 'ftyp') throw new Error('A resposta não é um MP4');
      blobUrl = URL.createObjectURL(new Blob([bytes], {type:'video/mp4'}));
      state = 'opening';
      video.src = blobUrl;
      video.load();
      retry.textContent = 'Reproduzir filme carregado';
      showPlaybackStatus('Filme carregado. Toque em Reproduzir.');
    } catch {
      showPlaybackStatus('O filme não carregou. Tente novamente.');
    } finally {
      retry.disabled = false;
    }
  });
  video.addEventListener('playing', () => {
    watch.hidden = true;
    retry.hidden = true;
    showPlaybackStatus('');
  });
  video.addEventListener('stalled', () => { if (state === 'video') retry.hidden = false; });

  function preparePlayback() {
    state = 'video';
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
    showPlaybackStatus('');
  }
  video.addEventListener('play', () => {
    if (state === 'opening') preparePlayback();
    video.dispatchEvent(new CustomEvent('lumevia-play', {bubbles:true, composed:true, detail:video}));
  });
  replay.addEventListener('click', async () => {
    preparePlayback();
    video.currentTime = 0;
    try { await video.play(); } catch { onPlaybackError(); }
  });
  video.addEventListener('error', onPlaybackError);
}

customElements.define('miguel-convite', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({mode:'open'});
    root.append(template.content.cloneNode(true));
    mountConvite(root);
  }
});
