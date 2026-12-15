const menu = document.querySelector('.mobile-menu');
const teaser = document.querySelector('#teaser');
const teaserControl = document.querySelector('#teaser-control');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const teaserLabel = teaserControl.querySelector('.teaser-label');
const inlineFilms = [...document.querySelectorAll('[data-inline-film]')];
let currentVideo;

function pauseOtherFilms(video) {
  if (video !== teaser && !teaser.paused) teaser.pause();
  if (currentVideo !== video) currentVideo?.pause();
  currentVideo = video;
}

document.addEventListener('click', event => {
  const button = event.composedPath().find(node => node?.tagName === 'BUTTON');
  if (!button || !['start','replay','pause-film'].includes(button.id)) return;
  const host = button.getRootNode()?.host;
  if (!host || !['LIA-CONVITE','CLARA-CONVITE','MIGUEL-CONVITE'].includes(host.tagName)) return;
  const video = host.shadowRoot?.querySelector('video');
  if (video && video !== currentVideo) pauseOtherFilms(video);
}, {capture:true});

document.addEventListener('lumevia-play', event => {
  pauseOtherFilms(event.detail);
});

menu.addEventListener('click', event => {
  if (event.target.closest('a')) menu.open = false;
});
menu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
document.addEventListener('click', event => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});

const teaserStatus = document.querySelector('#teaser-status');
let teaserAttempt = 0;
let teaserFailed = false;
let teaserTimeout;

function syncTeaser() {
  const state = teaserFailed ? 'retry' : teaser.ended ? 'replay' : teaser.paused ? 'play' : 'pause';
  teaserControl.dataset.state = state;
  teaserLabel.textContent = {
    retry: 'Tentar de novo',
    replay: 'Rever prévia',
    play: 'Reproduzir prévia',
    pause: 'Pausar prévia'
  }[state];
}

function showTeaserError() {
  teaserFailed = true;
  clearTimeout(teaserTimeout);
  teaser.pause();
  teaser.classList.remove('has-frame');
  teaserControl.dataset.state = 'retry';
  teaserLabel.textContent = 'Tentar de novo';
  teaserStatus.textContent = 'A prévia não carregou.';
}

function playTeaser() {
  const attempt = ++teaserAttempt;
  if (!teaser.hasAttribute('src') || teaserFailed) {
    teaser.src = teaser.dataset.src;
  }
  teaserFailed = false;
  if (teaser.ended) teaser.currentTime = 0;
  teaser.muted = true;
  teaserStatus.textContent = '';
  clearTimeout(teaserTimeout);
  teaserTimeout = setTimeout(showTeaserError, 12000);
  teaser.play().catch(error => {
    if (attempt !== teaserAttempt) return;
    clearTimeout(teaserTimeout);
    if (error.name === 'NotAllowedError') syncTeaser();
    else if (error.name !== 'AbortError') showTeaserError();
  });
}

teaser.addEventListener('playing', () => {
  clearTimeout(teaserTimeout);
  pauseOtherFilms(teaser);
  teaser.classList.add('has-frame');
  syncTeaser();
});
teaser.addEventListener('pause', () => {
  clearTimeout(teaserTimeout);
  syncTeaser();
});
teaser.addEventListener('ended', () => { teaser.classList.remove('has-frame'); syncTeaser(); });
teaser.addEventListener('error', showTeaserError);
teaserControl.hidden = false;
motion.addEventListener('change', () => {
  if (motion.matches) teaser.pause();
});
const opensAtHero = ['', '#topo', '#main'].includes(location.hash);
// Keep the film available on demand on connections where autoplay can delay the commercial page.
const connection = navigator.connection;
const constrained = connection?.saveData || ['slow-2g','2g'].includes(connection?.effectiveType);
if (opensAtHero && !motion.matches && !constrained) {
  const { top, bottom } = teaser.parentElement.getBoundingClientRect();
  if (bottom > 0 && top < window.innerHeight) playTeaser();
}
teaserControl.addEventListener('click', () => {
  if (teaser.paused || teaserControl.dataset.state === 'retry') playTeaser();
  else teaser.pause();
});

for (const container of inlineFilms) {
  const video = container.querySelector('video');
  const button = container.querySelector('[data-play]');
  const feedback = container.querySelector('.film-feedback');
  const source = video.querySelector('source');
  let timeout;
  let failed = false;
  video.controls = false;
  container.dataset.enhanced = '';

  function reset() {
    clearTimeout(timeout);
    failed = true;
    video.pause();
    video.controls = false;
    container.classList.remove('has-frame');
    button.hidden = false;
    button.querySelector('span').textContent = 'Tentar de novo';
    button.setAttribute('aria-label', 'Tentar reproduzir o filme do casal novamente');
    feedback.textContent = 'O filme não carregou. Tente reproduzir novamente.';
    feedback.hidden = false;
  }

  button.addEventListener('click', () => {
    if (failed) video.load();
    failed = false;
    button.hidden = true;
    feedback.textContent = 'Carregando filme…';
    feedback.hidden = false;
    timeout = setTimeout(reset, 12000);
    video.play().catch(reset);
  });
  video.addEventListener('playing', () => {
    clearTimeout(timeout);
    pauseOtherFilms(video);
    container.classList.add('has-frame');
    video.controls = true;
    button.hidden = true;
    feedback.hidden = true;
  });
  video.addEventListener('waiting', () => {
    if (container.classList.contains('has-frame') && !video.paused) {
      clearTimeout(timeout);
      timeout = setTimeout(reset, 12000);
    }
  });
  for (const event of ['pause', 'ended']) {
    video.addEventListener(event, () => clearTimeout(timeout));
  }
  video.addEventListener('error', reset);
  source.addEventListener('error', reset);
}

// The early pricing shortcut opens the native catalog before jumping to it.
document.querySelector('.catalog-shortcut')?.addEventListener('click', () => {
  const catalog = document.getElementById('catalogo-completo');
  if (catalog) catalog.open = true;
});
