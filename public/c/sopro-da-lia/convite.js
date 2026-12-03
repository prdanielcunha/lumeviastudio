export function mountLia(root, mode) {
  const film = root.querySelector('#film');
  const canvas = root.querySelector('#smoke');
  const ctx = canvas.getContext('2d');
  const scene = root.querySelector('#scene');
  const hint = root.querySelector('#hint');
  const playbackError = root.querySelector('#playback-error');
  const party = root.querySelector('#party');
  const skip = root.querySelector('#skip');
  const replay = root.querySelector('#replay');
  const start = root.querySelector('#start');
  const announcement = root.querySelector('#announcement');
  const embedded = Boolean(mode) || new URLSearchParams(location.search).has('embed');
  if (embedded) {
    (root.host ? root.querySelector('.lia-layout') : document.body).classList.add('embedded');
    scene.append(start);
  }
  const smokeCover = new Image();
  if (mode !== 'trem') smokeCover.src = '/c/sopro-da-lia/media/fumaca.webp';
  let frameRequest;

  const grid = new Set();
  const strokes = [];
  let last = null;
  let pointer = null;
  let stage = 'opening';
  let brushRadius = 0;

  function drawLine(from, to) {
    const x = from.x * canvas.width;
    const y = from.y * canvas.height;
    const dx = (to.x - from.x) * canvas.width;
    const dy = (to.y - from.y) * canvas.height;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (brushRadius * .29)));
    ctx.globalCompositeOperation = 'destination-out';
    for (let step = 1; step <= steps; step++) {
      const cx = x + dx * step / steps;
      const cy = y + dy * step / steps;
      const falloff = ctx.createRadialGradient(cx, cy, brushRadius * .52, cx, cy, brushRadius);
      falloff.addColorStop(0, '#000');
      falloff.addColorStop(1, '#0000');
      ctx.fillStyle = falloff;
      ctx.fillRect(cx - brushRadius, cy - brushRadius, brushRadius * 2, brushRadius * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function fitMask() {
    if (stage !== 'smoke' || !scene.clientWidth || !scene.clientHeight) return;
    if (mode !== 'trem' && !smokeCover.naturalWidth) return;
    const scaleFactor = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(scene.clientWidth * scaleFactor);
    canvas.height = Math.round(scene.clientHeight * scaleFactor);
    if (mode === 'trem') {
      const veil = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      veil.addColorStop(0, '#f6e5c5');
      veil.addColorStop(.62, '#f5d8acdb');
      veil.addColorStop(1, '#b88c5850');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const scale = Math.max(canvas.width / smokeCover.naturalWidth, canvas.height / smokeCover.naturalHeight);
      const width = smokeCover.naturalWidth * scale;
      const height = smokeCover.naturalHeight * scale;
      ctx.drawImage(smokeCover, (canvas.width - width) * .42, (canvas.height - height) * .50, width, height);
    }
    brushRadius = Math.min(canvas.width, canvas.height) * .092;
    for (const [from, to] of strokes) drawLine(from, to);
  }

  function recordCoverage(a, b) {
    const cols = 28;
    const rows = 24;
    const width = canvas.width;
    const height = canvas.height;
    const ax = a.x * width;
    const ay = a.y * height;
    const dx = (b.x - a.x) * width;
    const dy = (b.y - a.y) * height;
    const lengthSquared = dx * dx + dy * dy;
    const squaredRadius = brushRadius * brushRadius;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const id = row * cols + col;
        if (grid.has(id)) continue;
        const x = ((col + .5) / cols) * width - ax;
        const y = ((row + .5) / rows) * height - ay;
        const progress = lengthSquared ? Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared)) : 0;
        if ((x - progress * dx) ** 2 + (y - progress * dy) ** 2 <= squaredRadius) grid.add(id);
      }
    }
    if (grid.size > cols * rows * .09) hint.hidden = true;
    if (mode === 'trem' && grid.size > cols * rows * .09) {
      party.removeAttribute('aria-hidden');
      party.classList.add('sweeping');
    }
    if (grid.size > cols * rows * .58) reveal(false);
  }

  function mark(event) {
    const rect = canvas.getBoundingClientRect();
    const now = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
    const from = last || now;
    drawLine(from, now);
    strokes.push([from, now]);
    last = now;
    recordCoverage(from, now);
  }

  canvas.addEventListener('pointerdown', event => {
    if (stage !== 'smoke' || pointer !== null || !brushRadius) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    mark(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (stage === 'smoke' && event.pointerId === pointer) mark(event);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, event => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      last = null;
    });
  }
  new ResizeObserver(fitMask).observe(scene);

  function coverScene() {
    if (stage !== 'playing') return;
    stage = 'smoke';
    canvas.hidden = false;
    const showCover = () => {
      if (stage !== 'smoke') return;
      fitMask();
      film.hidden = true;
      hint.hidden = false;
      announcement.textContent = mode === 'trem'
        ? 'Passe o dedo para revelar o convite ou use Revelar sem gesto.'
        : 'Passe o dedo sobre a fumaça ou use Revelar sem gesto.';
    };
    if (mode === 'trem') {
      film.pause();
      showCover();
    } else if (smokeCover.complete) {
      if (smokeCover.naturalWidth) showCover();
      else reveal(true);
    } else {
      smokeCover.addEventListener('load', showCover, { once: true });
    }
  }

  function stopFrameWatch() {
    if (frameRequest != null) film.cancelVideoFrameCallback(frameRequest);
    frameRequest = undefined;
  }

  function watchTrainFrame(_now, frame) {
    frameRequest = undefined;
    if (stage !== 'playing') return;
    if (frame.mediaTime >= 11.6) coverScene();
    else frameRequest = film.requestVideoFrameCallback(watchTrainFrame);
  }

  function reveal(moveFocus) {
    stopFrameWatch();
    stage = 'revealed';
    pointer = null;
    last = null;
    film.pause();
    film.hidden = true;
    start.hidden = true;
    playbackError.hidden = true;
    canvas.hidden = true;
    hint.hidden = true;
    skip.hidden = true;
    replay.hidden = false;
    party.classList.remove('sweeping');
    party.removeAttribute('aria-hidden');
    announcement.textContent = 'Convite revelado. Lia faz 2.';
    if (moveFocus) root.querySelector('#party-title').focus();
  }

  async function play() {
    stopFrameWatch();
    stage = 'playing';
    strokes.length = 0;
    grid.clear();
    canvas.hidden = true;
    hint.hidden = true;
    replay.hidden = true;
    skip.hidden = false;
    film.hidden = false;
    party.classList.remove('sweeping');
    party.setAttribute('aria-hidden', 'true');
    film.controls = embedded;
    if (film.readyState) film.currentTime = 0;
    if (root.activeElement === start || root.activeElement === replay) skip.focus({ preventScroll: true });
    start.hidden = true;
    playbackError.hidden = true;
    announcement.textContent = 'Filme em reprodução.';
    try {
      await film.play();
    } catch {
      if (stage !== 'playing') return;
      stage = 'opening';
      film.controls = true;
      playbackError.hidden = false;
      start.hidden = false;
      announcement.textContent = 'O filme não pôde ser reproduzido. Você pode revelar o convite sem gesto.';
      start.focus({ preventScroll: true });
    }
  }

  start.addEventListener('click', play);
  replay.addEventListener('click', play);
  skip.addEventListener('click', () => reveal(true));
  film.addEventListener('ended', () => {
    if (stage === 'opening') stage = 'playing';
    coverScene();
  });
  film.addEventListener('playing', () => {
    stage = 'playing';
    playbackError.hidden = true;
    start.hidden = true;
    if (root.host) root.host.dispatchEvent(new CustomEvent('lumevia-play', { bubbles: true, detail: film }));
    if (mode === 'trem' && film.requestVideoFrameCallback && frameRequest == null) {
      frameRequest = film.requestVideoFrameCallback(watchTrainFrame);
    }
  });
  if (mode === 'trem' && !film.requestVideoFrameCallback) {
    film.addEventListener('timeupdate', () => {
      if (film.currentTime >= 11.6) coverScene();
    });
  }
  smokeCover.addEventListener('error', () => {
    if (stage === 'smoke') reveal(true);
  });
}
