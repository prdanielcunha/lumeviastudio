const format = document.querySelector('#formato');
const occasion = document.querySelector('[name=ocasiao]');
const quoteTitle = document.querySelector('#quote-title');
const menu = document.querySelector('.mobile-menu');
const film = document.querySelector('#film-dialog');
const player = film.querySelector('video');
const teaser = document.querySelector('#teaser');
const teaserControl = document.querySelector('#teaser-control');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let filmTrigger;

function chooseFormat(value) {
  format.value = value;
  document.querySelector('#status').textContent = '';
  document.querySelector('#manual-copy').hidden = true;
}

function chooseOccasion(value) {
  if ([...occasion.options].some(option => option.value === value)) occasion.value = value;
}

const quoteParams = new URLSearchParams(location.search);
chooseOccasion(quoteParams.get('ocasiao'));
if ([...format.options].some(option => option.value === quoteParams.get('formato'))) {
  chooseFormat(quoteParams.get('formato'));
}

for (const link of document.querySelectorAll('[data-occasion]:not([data-film])')) {
  link.addEventListener('click', () => {
    chooseOccasion(link.dataset.occasion);
    quoteTitle.focus({ preventScroll: true });
  });
}

for (const link of document.querySelectorAll('[data-format]')) {
  link.addEventListener('click', () => {
    chooseFormat(link.dataset.format);
    quoteTitle.focus({ preventScroll: true });
  });
}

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

function syncTeaser() {
  teaserControl.textContent = teaser.paused ? 'Reproduzir prévia' : 'Pausar prévia';
}

function playTeaser() {
  teaser.src ||= teaser.dataset.src;
  teaser.muted = true;
  teaser.play().then(() => { teaser.hidden = false; }).catch(syncTeaser);
}

teaser.addEventListener('play', syncTeaser);
teaser.addEventListener('pause', syncTeaser);
teaser.addEventListener('ended', () => {
  teaser.hidden = true;
  syncTeaser();
});
teaser.addEventListener('error', () => {
  teaser.hidden = true;
  teaserControl.hidden = true;
});

function applyMotionPreference() {
  teaserControl.hidden = motion.matches;
  if (motion.matches) {
    teaser.pause();
    teaser.hidden = true;
  }
}

applyMotionPreference();
motion.addEventListener('change', applyMotionPreference);
if (!motion.matches && !navigator.connection?.saveData) {
  const start = () => { if (!motion.matches && !film.open) playTeaser(); };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
teaserControl.addEventListener('click', () => {
  if (teaser.paused) playTeaser();
  else teaser.pause();
});

for (const link of document.querySelectorAll('[data-film]')) {
  link.addEventListener('click', event => {
    if (typeof film.showModal !== 'function') return;
    event.preventDefault();
    teaser.pause();
    filmTrigger = link;
    document.querySelector('#film-title').textContent = link.dataset.title;
    player.setAttribute('aria-label', link.dataset.title + ', filme de convite demonstrativo');
    player.poster = link.dataset.poster;
    if (player.getAttribute('src') !== link.href) player.src = link.href;
    else if (player.readyState) player.currentTime = 0;
    film.showModal();
    player.play().catch(() => {});
  });
}

document.querySelector('#close-film').addEventListener('click', () => film.close());
film.addEventListener('close', () => {
  player.pause();
  if (film.returnValue === 'orcamento') {
    chooseFormat('filme');
    chooseOccasion(filmTrigger?.dataset.occasion);
    location.hash = 'orcamento';
    quoteTitle.focus();
  } else {
    filmTrigger?.focus();
  }
  film.returnValue = '';
});
document.querySelector('#film-quote').value = 'orcamento';

const form = document.querySelector('#quote-form');
const status = document.querySelector('#status');
const manual = document.querySelector('#manual-copy');
const textarea = manual.querySelector('textarea');

form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', () => {
  status.textContent = '';
  manual.hidden = true;
});

document.querySelector('#copy').hidden = false;
document.querySelector('#copy').addEventListener('click', async () => {
  const values = new FormData(form);
  const brief = [
    'Oi, Lumévia! Quero conversar sobre um orçamento.',
    'Formato: ' + format.selectedOptions[0].textContent,
    'Ocasião: ' + occasion.selectedOptions[0].textContent,
    'Tema: ' + (values.get('tema').trim() || 'Ainda não sei'),
    'Data aproximada: ' + (values.get('data').trim() || 'Ainda não sei')
  ].join('\n');
  manual.hidden = true;
  try {
    await navigator.clipboard.writeText(brief);
    status.textContent = 'Resumo copiado. Você pode colá-lo na conversa do Instagram.';
  } catch {
    textarea.value = brief;
    manual.hidden = false;
    textarea.focus();
    textarea.select();
    status.textContent = 'Selecione e copie o resumo abaixo.';
  }
});
