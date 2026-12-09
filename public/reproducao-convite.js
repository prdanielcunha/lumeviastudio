// Only release the next scene after the opening has visibly advanced and finished.
export function bindOpening(video, { source, onState, onFinish, fallback }) {
  let state = 'ready';
  let advanced = false;
  let timeout;
  let attempt = 0;
  let triedFallback = false;

  function setState(next) {
    clearTimeout(timeout);
    state = next;
    onState(next, advanced);
    if (next === 'loading' || next === 'playing') {
      // Watchdog: se o vídeo travar sem avançar (ex.: WebKit/Safari com
      // decodificação lenta), oferece "Tentar de novo" em vez de ficar
      // preso em "Carregando…". O relógio é reiniciado a cada avanço
      // (timeupdate), então vídeos longos que avançam não são cortados.
      timeout = setTimeout(() => fail(), 15000);
    }
  }

  function fail() {
    if (!['loading', 'playing'].includes(state)) return;
    attempt++;
    if (!fallback || triedFallback) {
      setState('error');
      video.pause();
      return;
    }
    triedFallback = true;
    advanced = false;
    video.pause();
    video.src = fallback;
    video.load();
    play();
  }

  async function play(restart = false) {
    const current = ++attempt;
    if (restart) {
      advanced = false;
      lastProgress = -1;
      if (state === 'error' || !video.hasAttribute('src')) {
        triedFallback = false;
        video.src = source;
        video.load();
      } else if (video.readyState) {
        video.currentTime = 0;
      }
    }
    setState('loading');
    try {
      await video.play();
    } catch (error) {
      if (current !== attempt) return;
      if (triedFallback && !video.muted && error.name === 'NotAllowedError') {
        video.muted = true;
        await play();
      } else {
        fail();
      }
    }
  }

  let lastProgress = -1;
  video.addEventListener('timeupdate', () => {
    // Reposiciona o watchdog enquanto o vídeo avança: vídeos longos
    // que avançam normalmente nunca são cortados; só a trava de
    // verdade (sem avanço por 15s) cai em fail().
    if (state === 'playing' && video.currentTime > lastProgress) {
      lastProgress = video.currentTime;
      clearTimeout(timeout);
      timeout = setTimeout(() => fail(), 15000);
    }
    // O avanço visível é marcado aqui, não só na transição 'loading' →
    // 'playing': o evento 'playing' pode antecipar essa transição, e
    // sem este marco o 'ended' cairia em fail() por advanced === false.
    if (video.paused || video.seeking ||
        video.currentTime < .08 || video.readyState < 2 || !video.videoWidth) return;
    advanced = true;
    if (state !== 'loading') return;
    setState('playing');
    video.dispatchEvent(new CustomEvent('lumevia-play', { bubbles: true, composed: true, detail: video }));
  });
  // O 'playing' do navegador é o sinal de que a reprodução começou, mesmo
  // que o primeiro timeupdate demore (WebKit/Safari pode travar a
  // decodificação nos primeiros quadros e só disparar timeupdate em 0.01s).
  // Sem ele, o controle "Pausar filme" ficava escondido durante toda a
  // espera, porque ele só aparece no estado 'playing'/'paused'.
  video.addEventListener('playing', () => {
    if (state !== 'loading' || video.paused) return;
    setState('playing');
    video.dispatchEvent(new CustomEvent('lumevia-play', { bubbles: true, composed: true, detail: video }));
  });
  video.addEventListener('waiting', () => {
    // Não volta para 'loading': durante uma pausa de buffer o usuário
    // precisa continuar vendo o controle de pausa. O watchdog de 15s
    // (armado em setState) cuida de oferecer nova tentativa se travar.
    if (state === 'playing' && !video.paused) {
      clearTimeout(timeout);
      timeout = setTimeout(() => fail(), 15000);
    }
  });
  video.addEventListener('pause', () => {
    if (video.paused && !video.ended && ['loading', 'playing'].includes(state)) {
      attempt++;
      setState('paused');
    }
  });
  video.addEventListener('error', fail);
  video.addEventListener('ended', () => {
    if (!['loading', 'playing'].includes(state)) return;
    if (!advanced || !Number.isFinite(video.duration) || video.currentTime < video.duration - .25) {
      fail();
      return;
    }
    setState('finished');
    onFinish();
  });

  return {
    start: () => play(true),
    toggle: () => {
      if (state === 'playing') video.pause();
      else if (state === 'paused') play();
    },
    cancel: () => {
      if (state === 'loading') {
        attempt++;
        setState('paused');
      }
      video.pause();
    }
  };
}
