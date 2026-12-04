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
    if (next === 'loading') {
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
