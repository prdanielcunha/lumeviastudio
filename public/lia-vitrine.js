import { mountLia } from './c/sopro-da-lia/convite.js?v=8';

const experience = document.createElement('template');
experience.innerHTML = `<style>
@import url('/c/sopro-da-lia/convite.css?v=10');
:host{display:block;color:var(--cream);font:16px/1.4 Manrope,system-ui,sans-serif;--gold:#e8cf9f;--ivory:#fff4de}
.embedded{background:transparent}
.scene{container-type:inline-size}
.party-copy{inset:10% auto auto 6%;max-width:64%}
.party h1{font-size:clamp(27px,9cqw,65px)}
.party .when,.party .venue{font-size:clamp(.75rem,2.9cqw,1rem)}
:host([data-film=trem]) #smoke:not([hidden]){animation:lia-veil-in .55s ease-out both}
.party.sweeping{animation:lia-type-in .45s ease-out both}
@keyframes lia-veil-in{from{opacity:0}to{opacity:1}}
@keyframes lia-type-in{from{opacity:.2}to{opacity:1}}
@media(prefers-reduced-motion:reduce){:host([data-film=trem]) #smoke:not([hidden]){animation:lia-veil-in .55s ease-out both}
.party.sweeping{animation:none}}
</style>
<main class="lia-layout">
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
    <video id="film" class="frame" preload="none" playsinline aria-label="O elefantinho sopra a vela e a fumaça cobre a cena"><source type="video/mp4"></video>
    <canvas id="smoke" class="frame" aria-hidden="true" hidden></canvas>
    <div id="hint" class="hint" hidden aria-hidden="true">
      <span class="hint-track"></span>
      <p>Passe o dedo para revelar</p>
    </div>
  </div>
  <div id="actions" class="actions">
    <span>Evento fictício</span>
    <div>
      <button type="button" id="skip">Revelar sem gesto</button>
      <button type="button" id="replay" hidden>Ver novamente</button>
    </div>
  </div>
  <p id="playback-error" class="playback-error" hidden>O vídeo não iniciou. Use o botão de reprodução no próprio vídeo ou revele o convite pelo botão acima.</p>
  <p class="announcement" id="announcement" aria-live="polite"></p>
</main>`;

const films = {
  trem: {
    src: '/assets/vitrine/o-trem-da-lia.mp4?v=3',
    poster: '/assets/vitrine/partida-lia.webp',
    label: 'O Trem da Lia'
  },
  sopro: {
    src: '/c/sopro-da-lia/media/sopro.mp4',
    poster: '/c/sopro-da-lia/media/capa.webp',
    label: 'O Sopro da Lia'
  }
};

for (const host of document.querySelectorAll('lia-convite')) {
  const mode = host.dataset.film;
  const details = films[mode];
  const root = host.attachShadow({ mode: 'open' });
  root.append(experience.content.cloneNode(true));
  const video = root.getElementById('film');
  video.poster = details.poster;
  video.setAttribute('aria-label', details.label);
  video.querySelector('source').src = details.src;
  if (mode === 'trem') root.getElementById('garden').src = '/assets/vitrine/final-trem-lia.webp';
  mountLia(root, mode);
}

const storyButtons = [...document.querySelectorAll('[data-lia-story]')];
const captions = [...document.querySelectorAll('[data-lia-caption]')];

function selectStory(mode) {
  for (const button of storyButtons) {
    const selected = button.dataset.liaStory === mode;
    button.setAttribute('aria-pressed', selected);
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = !selected;
    if (!selected) panel.querySelector('lia-convite').shadowRoot.querySelector('video').pause();
  }
  for (const caption of captions) caption.hidden = caption.dataset.liaCaption !== mode;
}

for (const button of storyButtons) {
  button.addEventListener('click', () => selectStory(button.dataset.liaStory));
}
if (location.hash === '#sopro-na-vitrine') selectStory('sopro');
