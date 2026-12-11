const format = document.querySelector('#formato');
const occasion = document.querySelector('[name=ocasiao]');
const quoteTitle = document.querySelector('#quote-title');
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

document.addEventListener('lumevia-play', event => {
  pauseOtherFilms(event.detail);
});

function chooseFormat(value) {
  format.value = [...format.options].some(o=>o.value===value)?value:'';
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

document.addEventListener('click',event=>{const link=event.target.closest?.('[data-occasion], [data-format]');if(!link)return;if(link.dataset.occasion)chooseOccasion(link.dataset.occasion);if(link.dataset.format)chooseFormat(link.dataset.format);updateWhatsAppDraft();quoteTitle.focus({preventScroll:true});});
document.addEventListener('lumevia-catalog-rendered',updateWhatsAppDraft);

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
teaser.addEventListener('ended', syncTeaser);
teaser.addEventListener('error', showTeaserError);
teaserControl.hidden = false;
motion.addEventListener('change', () => {
  if (motion.matches) teaser.pause();
});
const opensAtHero = ['', '#topo', '#main'].includes(location.hash);
if (opensAtHero && !motion.matches && !navigator.connection?.saveData) {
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

const form = document.querySelector('#quote-form');
const status = document.querySelector('#status');
const manual = document.querySelector('#manual-copy');
const textarea = manual.querySelector('textarea');

const whatsapp = document.querySelector('#whatsapp-contact');
// Public number confirmed by the official Connect contact endpoint. Keep the
// no-JS link on Connect so it resolves the current provider number directly.
const whatsappNumber = '554399907071';
const directWhatsApp = document.querySelector('#whatsapp-direct');
if (directWhatsApp) {
  const directUrl = new URL('https://wa.me/' + whatsappNumber);
  directUrl.searchParams.set('text', 'Oi, Lumévia! Vim pelo site e quero conhecer os convites de lançamento.');
  directWhatsApp.href = directUrl.href;
}

function quoteSummary({ whatsappFormatting = false } = {}) {
  const values = new FormData(form);
  const detail = name => {
    const value = values.get(name).replace(/\s+/g, ' ').trim();
    return /^ainda não sei[.!]?$/i.test(value) ? '' : value;
  };
  // The native input returns a calendar date without a time zone.
  const eventDate = values.get('data').split('-').reverse().join('/');
  const lines = [
    ['Nome', values.get('nome').replace(/\s+/g, ' ').trim()],
    ['Formato', format.value && format.selectedOptions[0].textContent],
    ['Ocasião', occasion.value && occasion.selectedOptions[0].textContent],
    ['Tema', detail('tema')],
    ['Data do evento', eventDate]
  ].filter(([, value]) => value).map(([label, value]) =>
    `${whatsappFormatting ? `*${label}:*` : `${label}:`} ${value}`
  );
  const greeting = 'Oi, Lumévia! Vim pelo site e gostaria de pedir um orçamento.';
  return lines.length ? greeting + '\n\n' + lines.join('\n') : greeting;
}

function updateWhatsAppDraft() {
  const url = new URL('https://wa.me/' + whatsappNumber);
  url.searchParams.set('text', quoteSummary({ whatsappFormatting: true }));
  whatsapp.href = url.href;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  updateWhatsAppDraft();
  whatsapp.click();
});
form.addEventListener('input', () => {
  status.textContent = '';
  manual.hidden = true;
  updateWhatsAppDraft();
});
whatsapp.addEventListener('focus', updateWhatsAppDraft);
whatsapp.addEventListener('click', updateWhatsAppDraft);
updateWhatsAppDraft();

document.querySelector('#copy').hidden = false;
document.querySelector('#copy').addEventListener('click', async () => {
  const brief = quoteSummary();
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

// The early pricing shortcut opens the native catalog before jumping to it.
document.querySelector('.catalog-shortcut')?.addEventListener('click', () => {
  const catalog = document.getElementById('catalogo-completo');
  if (catalog) catalog.open = true;
});
