const film = document.querySelector('#film');
const canvas = document.querySelector('#smoke');
const ctx = canvas.getContext('2d');
const scene = document.querySelector('#scene');
const hint = document.querySelector('#hint');
const playbackError = document.querySelector('#playback-error');
const party = document.querySelector('#party');
const skip = document.querySelector('#skip');
const replay = document.querySelector('#replay');
const start = document.querySelector('#start');
const announcement = document.querySelector('#announcement');
const embedded = new URLSearchParams(location.search).has('embed');
if (embedded) {
  document.body.classList.add('embedded');
  scene.append(start);
}
const cover = new Image();
cover.src = 'media/fumaca.webp';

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
  if (stage !== 'smoke' || !cover.naturalWidth) return;
  const scaleFactor = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(scene.clientWidth * scaleFactor);
  canvas.height = Math.round(scene.clientHeight * scaleFactor);
  const scale = Math.max(canvas.width / cover.naturalWidth, canvas.height / cover.naturalHeight);
  const width = cover.naturalWidth * scale;
  const height = cover.naturalHeight * scale;
  ctx.drawImage(cover, (canvas.width - width) * .42, (canvas.height - height) * .50, width, height);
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
    announcement.textContent = 'Passe o dedo sobre a fumaça ou use Revelar sem gesto.';
  };
  if (cover.complete) {
    if (cover.naturalWidth) showCover();
    else reveal(true);
  } else {
    cover.addEventListener('load', showCover, { once: true });
  }
}

function reveal(moveFocus) {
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
  party.removeAttribute('aria-hidden');
  announcement.textContent = 'Convite revelado. Lia faz 2.';
  if (moveFocus) document.querySelector('#party-title').focus();
}

async function play() {
  stage = 'playing';
  strokes.length = 0;
  grid.clear();
  canvas.hidden = true;
  hint.hidden = true;
  replay.hidden = true;
  skip.hidden = false;
  film.hidden = false;
  party.setAttribute('aria-hidden', 'true');
  film.controls = embedded;
  if (film.readyState) film.currentTime = 0;
  if (document.activeElement === start || document.activeElement === replay) skip.focus({ preventScroll: true });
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
});
cover.addEventListener('error', () => {
  if (stage === 'smoke') reveal(true);
});
