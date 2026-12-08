import { insertStyledInvite } from '/estilo-convite.js';
import { bindOpening } from "/reproducao-convite.js?v=2";

const template = document.createElement('template');
template.innerHTML = `<link rel="stylesheet" href="/c/noite-das-constelacoes/experiencia.css?v=2"><div class="experience">
<p class="clara-brand">Lumévia Studio</p>
<main class="stage" data-state="ready" data-stars="0" aria-label="Convite interativo Noite das Constelações">
  <img class="cover" src="/c/noite-das-constelacoes/media/constelacoes.png" alt="" width="512" height="910">
  <video id="movie" class="movie"  playsinline muted preload="none" aria-label="Abertura cinematográfica"></video>
  <img id="opening-poster" class="cover" src="/c/noite-das-constelacoes/primeiro.png" alt="">
  <p id="playback-status" role="status" hidden></p>
  <button id="pause-film" hidden>Pausar filme</button>
  <section id="start-layer" class="layer"><button part="abertura" class="primary" id="start">Reproduzir abertura</button></section>

  <div class="scene" aria-hidden="true" hidden>
    <img class="scene-sky" src="/c/noite-das-constelacoes/ceu-aberto.webp" alt="" decoding="async">
    <img class="scene-room" src="/c/noite-das-constelacoes/ceu-aberto.webp" alt="" decoding="async">
  </div>
  <svg class="stars" viewBox="0 0 512 910" aria-hidden="true" hidden>
    <path id="route"/>
    <path id="trace"/>
    <path id="tether"/>
    <path id="constellation-detail" d="M139 325L112 280L204 275L235 242L272 302L333 252L370 242L394 302L421 271" fill="none" stroke="#ffdfa8" stroke-width=".85"/>
    <g class="star" data-part="0" transform="translate(249 462)"><circle class="halo" r="19"/><path class="spark" d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2Z"/></g>
    <g class="star" data-part="1" transform="translate(139 325)"><circle class="halo" r="17"/><path class="spark" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/></g>
    <g class="star" data-part="2" transform="translate(204 275)"><circle class="halo" r="17"/><path class="spark" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/></g>
    <g class="star" data-part="3" transform="translate(272 302)"><circle class="halo" r="17"/><path class="spark" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/></g>
    <g class="star" data-part="4" transform="translate(333 252)"><circle class="halo" r="17"/><path class="spark" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/></g>
    <g class="star" data-part="5" transform="translate(394 302)"><circle class="halo" r="17"/><path class="spark" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/></g>
  </svg>
  <section id="interaction" class="layer" aria-label="Traçar a constelação" hidden>
    <div id="touch-surface" aria-hidden="true"></div>
    <div class="controls">
      <p id="hint" aria-live="polite">Toque a luz no centro da esfera</p>
      <button id="next-star">Acender a esfera</button>
      <button id="skip" type="button">Revelar sem gesto</button>
    </div>
  </section>
  <section id="final" class="final-text" tabindex="-1" aria-label="Detalhes da festa" hidden>
    <div class="title" aria-hidden="true"><p class="eyebrow">Noite das Constelações</p><h1>Clara</h1><p class="age">15 anos</p></div>
    <div class="event" aria-hidden="true"><time datetime="2027-08-15T19:30:00-03:00">15 de agosto de 2027 · 19h30</time><p class="place">Casa Boreal</p><p class="city">Curitiba</p></div>
  </section>
  <nav class="invite-menu" aria-label="Informações da festa" hidden>
    <button type="button" data-panel="evento" aria-haspopup="dialog"><span class="medallion" aria-hidden="true"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="5" width="14" height="12" rx="2"/><path d="M6 3v4m8-4v4M3 9h14m-11 4h3m2 0h3"/></svg></span>Evento</button>
    <button type="button" data-panel="local" aria-haspopup="dialog"><span class="medallion" aria-hidden="true"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 8c0 4-6 9-6 9S4 12 4 8a6 6 0 1 1 12 0Z"/><circle cx="10" cy="8" r="2"/></svg></span>Mapa</button>
    <button type="button" data-panel="levar" aria-haspopup="dialog"><span class="medallion" aria-hidden="true"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 9h12v8H4zm-1-3h14v3H3zm7 0v11M10 6c-6 0-5-5-2-3l2 3Zm0 0c6 0 5-5 2-3l-2 3Z"/></svg></span>O que levar</button>
  </nav>
  <button id="replay" hidden>Ver novamente</button>
</main>
<p class="note">Convite demonstrativo · Evento fictício</p>
<p class="note commercial"><a href="/?ocasiao=quinze-anos&amp;formato=interativo#orcamento">Pedir um convite assim</a><a href="/#trabalhos">Voltar à vitrine</a></p>
<dialog class="info-sheet" aria-labelledby="sheet-title">
  <header><h2 id="sheet-title"></h2><form method="dialog"><button class="close" aria-label="Fechar">×</button></form></header>
  <div id="sheet-content"></div>
</dialog>
<template id="panel-evento">
  <p><strong>Noite das Constelações · 15 anos de Clara</strong></p>
  <p>15 de agosto de 2027, às 19h30.<br>Casa Boreal · Curitiba, PR.</p>
</template>
<template id="panel-local">
  <p><strong>Casa Boreal · Curitiba, PR</strong></p>
  <p>O local da festa é fictício nesta demonstração. O mapa abre a cidade de Curitiba.</p>
  <a href="https://www.google.com/maps/search/?api=1&amp;query=Curitiba%2C%20Paran%C3%A1" target="_blank" rel="noopener noreferrer">Ver Curitiba no mapa</a>
</template>
<template id="panel-levar">
  <p><strong>Traje sugerido</strong><br>Esporte fino. Vale levar um agasalho para aproveitar a noite com conforto.</p>
  <p><strong>Presentes</strong><br>Opcionais. A Clara quer celebrar com você.</p>
</template>
</div>`;

function mountClara(host) {
  const root = host.attachShadow({ mode: 'open' });
  insertStyledInvite(root, template);
  const byId = id => root.getElementById(id);
  const stage = root.querySelector('.stage');
  const embedded = host.hasAttribute('embedded') || new URLSearchParams(location.search).has('embed');
  root.querySelector('.experience').classList.toggle('embedded', embedded);
  const movie = byId('movie');
  const stars = root.querySelector('.stars');
  const scene = root.querySelector('.scene');
  const surface = byId('touch-surface');
  const nodes = [...stars.querySelectorAll('.star')];
  const waypoints = [[249,462],[139,325],[204,275],[272,302],[333,252],[394,302]];
  const hints = ['Toque a luz no centro da esfera','Leve a luz à primeira estrela','Siga a luz até a segunda estrela','Acenda a estrela central','Conecte a quarta estrela','Ligue a última estrela para abrir o convite'];
  const actions = ['Acender a esfera','Acender primeira estrela','Acender segunda estrela','Acender terceira estrela','Acender quarta estrela','Revelar o convite'];
  const inviteMenu = root.querySelector('.invite-menu');
  const information = root.querySelector('.info-sheet');
  const panelTitles = { evento: 'O evento', local: 'Como chegar', levar: 'O que levar' };
  let menuTrigger = null;
  inviteMenu.addEventListener('click', event => {
    const trigger = event.target.closest('[data-panel]');
    if (!trigger || information.open) return;
    menuTrigger = trigger;
    const key = trigger.dataset.panel;
    byId('sheet-title').textContent = panelTitles[key];
    byId('sheet-content').replaceChildren(byId('panel-' + key).content.cloneNode(true));
    information.showModal();
  });
  information.addEventListener('click', event => {
    if (event.target === information) {
      const bounds = information.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) information.close();
    }
  });
  information.addEventListener('close', () => menuTrigger?.focus({ preventScroll: true }));
  let completed = -1;
  let pointerId = null;

  function setState(state) {
    stage.dataset.state = state;
    byId('start-layer').hidden = state !== 'ready';
    byId('interaction').hidden = state !== 'gesture';
    byId('replay').hidden = state !== 'details';
    inviteMenu.hidden = state !== 'details';
    const showScene = state === 'gesture' || state === 'details';
    for (const element of [scene, stars, byId('final')]) element.toggleAttribute('hidden', !showScene);
  }

  function drawConstellation() {
    stage.dataset.stars = Math.max(0, completed);
    const finished = completed === waypoints.length - 1;
    const trace = waypoints.slice(0, completed + 1).map(([x,y], i) => (i ? 'L' : 'M') + x + ' ' + y);
    byId('trace').setAttribute('d', trace.join(' '));
    byId('tether').setAttribute('d', '');
    byId('route').setAttribute('d', completed < 0 || finished ? '' :
      'M' + waypoints[completed].join(' ') + ' L' + waypoints[completed + 1].join(' '));
    nodes.forEach((node, index) => {
      node.dataset.active = index === completed + 1;
      node.dataset.lit = index <= completed;
    });
    root.querySelector('.title').setAttribute('aria-hidden', completed < 3);
    root.querySelector('.event').setAttribute('aria-hidden', !finished);
    if (finished) {
      pointerId = null;
      setState('details');
      if(location.pathname==='/')document.dispatchEvent(new Event('lumevia-reveal-complete'));
      byId('final').focus({ preventScroll: true });
    } else {
      byId('hint').textContent = hints[completed + 1];
      byId('next-star').textContent = actions[completed + 1];
    }
  }

  function connectNext() {
    if (stage.dataset.state !== 'gesture' || completed >= waypoints.length - 1) return;
    completed += 1;
    drawConstellation();
  }

  // Alternativa sem gesto (espelha a Passagem Secreta): revela o convite
  // completo sem precisar traçar as estrelas. Quem usa teclado, leitor
  // de tela, prefere movimento reduzido ou não consegue fazer o gesto
  // chega ao mesmo final — drawConstellation() com a última estrela
  // acesa cai no ramo "finished" e abre os detalhes da festa.
  function revealWithoutGesture() {
    if (stage.dataset.state !== 'gesture') return;
    completed = waypoints.length - 1;
    drawConstellation();
  }

  function beginGesture() {
    byId('opening-poster').hidden = true;
    completed = -1;
    pointerId = null;
    setState('gesture');
    drawConstellation();
  }

  const opening = bindOpening(movie, {
    source: '/assets/vitrine/clara-abertura.mp4?v=1',
    onState(state, advanced) {
      const initial = state === 'error';
      byId('opening-poster').hidden = advanced && !initial;
      byId('start').textContent = initial ? 'Tentar de novo' : 'Reproduzir abertura';
      if (initial) setState('ready');
      byId('pause-film').hidden = state !== 'playing' && state !== 'paused';
      byId('pause-film').textContent = state === 'paused' ? 'Continuar filme' : 'Pausar filme';
      const status = byId('playback-status');
      status.textContent = state === 'loading' ? 'Carregando abertura…'
        : initial ? 'A abertura não carregou. Toque para tentar de novo.' : '';
      status.hidden = !status.textContent;
    },
    onFinish: beginGesture
  });

  function play() {
    completed = -1;
    pointerId = null;
    stage.dataset.stars = '0';
    movie.hidden = false;
    setState('film');
    opening.start();
  }

  function tracePointer(event) {
    if (stage.dataset.state !== 'gesture' || completed >= waypoints.length - 1) return;
    const rect = stars.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 512 / rect.width;
    const y = (event.clientY - rect.top) * 910 / rect.height;
    const [targetX, targetY] = waypoints[completed + 1];
    if (Math.hypot(x - targetX, y - targetY) <= 35) {
      connectNext();
    } else if (completed >= 0) {
      byId('tether').setAttribute('d', 'M' + waypoints[completed].join(' ') + ' L' + x + ' ' + y);
    }
  }
  surface.addEventListener('pointerdown', event => {
    if (pointerId !== null) return;
    pointerId = event.pointerId;
    surface.setPointerCapture(pointerId);
    tracePointer(event);
  });
  surface.addEventListener('pointermove', event => {
    if (event.pointerId === pointerId) tracePointer(event);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    surface.addEventListener(name, event => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      byId('tether').setAttribute('d', '');
    });
  }

  byId('next-star').addEventListener('click', connectNext);
  byId('skip').addEventListener('click', revealWithoutGesture);
  byId('start').addEventListener('click', play);
  byId('replay').addEventListener('click', play);
  byId('pause-film').addEventListener('click', opening.toggle);
}

for (const host of document.querySelectorAll('clara-convite')) mountClara(host);
