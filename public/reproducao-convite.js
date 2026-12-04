// Only release the next scene after the opening has visibly advanced and finished.
export function bindOpening(video, { source, onState, onFinish, fallback }) {
  let state = 'ready';
  let advanced = false;
  let timeout;
  let attempt = 0;
  let fallbackSource;
  let triedFallback = false;

  function setState(next) {
    clearTimeout(timeout);
    state = next;
    onState(next, advanced);
    if (next === 'loading') {
      timeout = setTimeout(() => fail(), 15000);
    }
  }

  async function fail() {
    if (!['loading', 'playing'].includes(state)) return;
    const current = ++attempt;
    if (!fallback || triedFallback) {
      setState('error');
      video.pause();
      return;
    }
    triedFallback = true;
    setState('recovering');
    video.pause();
    try {
      fallbackSource = await fallback();
      if (current !== attempt) return;
      advanced = false;
      video.src = fallbackSource;
      await play();
    } catch {
      if (current === attempt) setState('error');
    }
  }

  async function play(restart = false) {
    const current = ++attempt;
    if (restart) {
      advanced = false;
      if (state === 'error' || !video.hasAttribute('src')) {
        triedFallback = Boolean(fallbackSource);
        video.src = fallbackSource || source;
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
      if (fallbackSource && !video.muted && error.name === 'NotAllowedError') {
        video.muted = true;
        await play();
      } else {
        fail();
      }
    }
  }

  video.addEventListener('timeupdate', () => {
    if (state !== 'loading' || video.paused || video.seeking ||
        video.currentTime < .08 || video.readyState < 2 || !video.videoWidth) return;
    advanced = true;
    setState('playing');
    video.dispatchEvent(new CustomEvent('lumevia-play', { bubbles: true, composed: true, detail: video }));
  });
  video.addEventListener('waiting', () => {
    if (state === 'playing' && !video.paused) setState('loading');
  });
  video.addEventListener('pause', () => {
    if (!video.ended && ['loading', 'playing'].includes(state)) {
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
      if (['loading', 'recovering'].includes(state)) {
        attempt++;
        setState('paused');
      }
      video.pause();
    }
  };
}
