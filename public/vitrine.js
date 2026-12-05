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
  if (currentVideo !== video) currentVideo?.pause();
  currentVideo = video;
}

document.addEventListener('lumevia-play', event => {
  pauseOtherFilms(event.detail);
});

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

for (const link of document.querySelectorAll('[data-occasion], [data-format]')) {
  link.addEventListener('click', () => {
    if (link.dataset.occasion) chooseOccasion(link.dataset.occasion);
    if (link.dataset.format) chooseFormat(link.dataset.format);
    updateWhatsAppDraft();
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
  teaserControl.dataset.state = teaser.ended ? 'replay' : teaser.paused ? 'play' : 'pause';
  teaserLabel.textContent = teaser.ended ? 'Rever prévia' : teaser.paused ? 'Reproduzir prévia' : 'Pausar prévia';
}

function playTeaser() {
  teaser.src ||= teaser.dataset.src;
  if (teaser.ended) teaser.currentTime = 0;
  teaser.hidden = false;
  teaser.muted = true;
  teaser.play().catch(() => {
    teaser.hidden = true;
    syncTeaser();
  });
}

teaser.addEventListener('play', () => {
  pauseOtherFilms(teaser);
  syncTeaser();
});
teaser.addEventListener('pause', syncTeaser);
teaser.addEventListener('ended', syncTeaser);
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
const opensAtHero = ['', '#topo', '#main'].includes(location.hash);
if (opensAtHero && !motion.matches && !navigator.connection?.saveData) {
  const start = () => {
    const { top, bottom } = teaser.parentElement.getBoundingClientRect();
    const premiere = document.querySelector('#invite-premiere');
    if (!motion.matches && !premiere.open && !currentVideo && bottom > 0 && top < window.innerHeight) playTeaser();
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
teaserControl.addEventListener('click', () => {
  if (teaser.paused) playTeaser();
  else teaser.pause();
});

for (const container of inlineFilms) {
  const video = container.querySelector('video');
  const button = container.querySelector('[data-play]');
  const feedback = container.querySelector('.film-feedback');
  video.controls = false;
  const fallback = () => {
    video.controls = true;
    button.hidden = true;
    feedback.hidden = false;
  };
  button.addEventListener('click', () => {
    video.controls = true;
    button.hidden = true;
    feedback.hidden = true;
    video.play().catch(fallback);
  });
  video.addEventListener('playing', () => {
    pauseOtherFilms(video);
    button.hidden = true;
    feedback.hidden = true;
  });
  video.addEventListener('error', fallback);
  video.querySelector('source').addEventListener('error', fallback);
}

const form = document.querySelector('#quote-form');
const status = document.querySelector('#status');
const manual = document.querySelector('#manual-copy');
const textarea = manual.querySelector('textarea');

const whatsapp = document.querySelector('#whatsapp-contact');
// Public number confirmed by the official Connect contact endpoint. Keep the
// no-JS link on Connect so it resolves the current provider number directly.
const whatsappNumber = '554399907071';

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
