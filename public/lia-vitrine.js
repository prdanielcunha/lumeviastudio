import { mountLia } from './c/sopro-da-lia/convite.js?v=10';

const experience = document.createElement('template');
experience.innerHTML = `<style>
@import url('/c/sopro-da-lia/convite.css?v=11');
:host{display:block;color:var(--cream);font:16px/1.4 Manrope,system-ui,sans-serif;--gold:#e8cf9f;--ivory:#fff4de}
.embedded{background:transparent}
.lia-layout.embedded{width:100%;padding:0}
.embedded .actions:not(:has(button:not([hidden]))){display:none}
.scene{container-type:inline-size}
.party-copy{inset:10% auto auto 6%;max-width:64%}
.party h1{font-size:clamp(27px,9cqw,65px)}
.party .when,.party .venue{font-size:clamp(.75rem,2.9cqw,1rem)}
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
    <video id="film" class="frame" preload="none" playsinline aria-label="O elefantinho sopra a vela e a fumaça cobre a cena"></video>
    <img id="opening-poster" class="frame" alt="">
    <p id="playback-status" role="status" hidden></p>
    <button type="button" id="pause-film" hidden>Pausar filme</button>
    <canvas id="smoke" class="frame" aria-hidden="true" hidden></canvas>
    <div id="hint" class="hint" hidden aria-hidden="true">
      <span class="hint-track"></span>
      <p>Passe o dedo para revelar</p>
    </div>
  </div>
  <div id="actions" class="actions">
    <span>Evento fictício</span>
    <div>
      <button type="button" id="skip" hidden>Revelar sem gesto</button>
      <button type="button" id="replay" hidden>Ver novamente</button>
    </div>
  </div>
  <p class="announcement" id="announcement" aria-live="polite"></p>
</main>`;

for (const host of document.querySelectorAll('lia-convite')) {
  const root = host.attachShadow({ mode: 'open' });
  root.append(experience.content.cloneNode(true));
  root.getElementById('opening-poster').src = '/c/sopro-da-lia/media/capa.webp';
  mountLia(root);
}
