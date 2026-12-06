import * as F from '/cloud.js';
import { mountExperience } from '/engine.js';
import { validId } from '/model.js';

const root = document.querySelector('#experience');
const id = location.pathname.split('/').filter(Boolean)[1];
let ctx;
let temporaryGuestToken;

function getGuestToken() {
  const key = 'lumevia-rsvp-' + id;
  try {
    const token = localStorage.getItem(key);
    if (/^[a-f0-9]{64}$/.test(token ?? '')) return token;
  } catch { /* Embedded browsers can restrict storage. */ }
  temporaryGuestToken ??= Array.from(crypto.getRandomValues(new Uint8Array(32)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  try { localStorage.setItem(key, temporaryGuestToken); } catch { /* Reuse the token for this open page. */ }
  return temporaryGuestToken;
}

function openRsvp(scene, trigger = document.activeElement) {
  const overlay = document.createElement('dialog');
  overlay.className = 'modal rsvp-dialog';
  overlay.setAttribute('aria-labelledby', 'rsvp-title');
  overlay.innerHTML = `<div>
    <h2 id="rsvp-title">Confirme sua presença</h2>
    <form class="rsvp-form">
      <label>Seu nome<input name="name" required maxlength="100" autocomplete="name"></label>
      <label>Você vai?<select name="attending"><option value="yes">Sim</option><option value="no">Não</option></select></label>
      <label>Pessoas, incluindo você<input name="partySize" type="number" min="1" max="10" value="1" required></label>
      <p>O organizador recebe seu nome, sua resposta e o total de pessoas.</p>
      <button type="submit" hidden>Enviar confirmação</button>
      <div class="rsvp-access" hidden>
        <p>Entre com o Google para enviar a resposta. Se estiver no WhatsApp ou Instagram, abra o convite no navegador do celular.</p>
        <button type="button" data-google>Entrar com Google</button>
        <button type="button" data-copy>Copiar link da confirmação</button>
        <label data-copy-field hidden>Link da confirmação<input readonly></label>
      </div>
      <p role="status"></p>
      <button type="button" data-close>Fechar</button>
    </form>
  </div>`;
  scene.append(overlay);
  const form = overlay.querySelector('form');
  const message = form.querySelector('[role=status]');
  const submit = form.querySelector('[type=submit]');
  function updatePartySize() {
    const attending = form.elements.attending.value === 'yes';
    const size = form.elements.partySize;
    size.disabled = !attending;
    if (attending && Number(size.value) < 1) size.value = 1;
  }

  let guestRsvpEnabled = false;
  const access = form.querySelector('.rsvp-access');
  const google = form.querySelector('[data-google]');
  const embedded = /Instagram|FBAN|FBAV|WhatsApp/i.test(navigator.userAgent);
  function showLegacy() {
    const user = ctx.auth.currentUser;
    submit.hidden = !user || user.isAnonymous;
    access.hidden = !submit.hidden;
    google.hidden = embedded;
    message.textContent = '';
  }
  message.textContent = 'Preparando a confirmação…';
  void (async () => {
    try {
      const response = await fetch('/api/healthz', { cache:'no-store', signal:typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(4000) : undefined });
      guestRsvpEnabled = response.ok && (await response.json()).guestRsvpEnabled === true;
    } catch { /* Fall back to the existing login. */ }
    await ctx.auth.authStateReady?.();
    if (guestRsvpEnabled) {
      submit.hidden = false;
      message.textContent = '';
    } else showLegacy();
  })();
  google.onclick = async () => {
    google.disabled = true;
    try {
      await F.signInWithPopup(ctx.auth, new F.GoogleAuthProvider());
      showLegacy();
    } catch {
      message.textContent = 'Não foi possível entrar aqui. Abra o link no navegador do celular.';
    } finally { google.disabled = false; }
  };
  form.querySelector('[data-copy]').onclick = async () => {
    const link = new URL(location.pathname, location.origin);
    link.hash = 'presenca';
    try {
      await navigator.clipboard.writeText(link.href);
      message.textContent = 'Link copiado.';
    } catch {
      const copy = form.querySelector('[data-copy-field]');
      const input = copy.querySelector('input');
      copy.hidden = false;
      input.value = link.href;
      input.focus();
      input.select();
    }
  };
  form.elements.attending.addEventListener('change', updatePartySize);
  form.querySelector('[data-close]').onclick = () => overlay.close();
  overlay.addEventListener('close', () => {
    overlay.remove();
    trigger?.focus({preventScroll:true});
  }, {once:true});

  form.onsubmit = async event => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    if (!name) {
      form.elements.name.focus();
      message.textContent = 'Informe seu nome.';
      return;
    }
    const attending = form.elements.attending.value === 'yes';
    const partySize = attending ? Number(form.elements.partySize.value) : 0;
    if (attending && (!Number.isInteger(partySize) || partySize < 1 || partySize > 10)) {
      message.textContent = 'Informe entre 1 e 10 pessoas.';
      return;
    }
    submit.disabled = true;
    message.textContent = 'Enviando sua resposta…';
    try {
      await ctx.auth.authStateReady?.();
      const user = ctx.auth.currentUser;
      if (user && !user.isAnonymous) {
        await F.setDoc(F.doc(ctx.db, 'invites', id, 'rsvp', user.uid),
          {name, attending, partySize, updatedAt:F.serverTimestamp()});
      } else if (guestRsvpEnabled) {
        const result = await fetch('/api/invites/' + encodeURIComponent(id) + '/rsvp', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({ name, attending, partySize, token: getGuestToken() }),
        });
        if (result.status === 404) {
          message.textContent = 'Este convite está indisponível ou expirou.';
          return;
        }
        if (result.status === 429) {
          message.textContent = 'Muitas confirmações agora. Tente novamente em alguns minutos.';
          return;
        }
        if (!result.ok || (await result.json()).ok !== true) throw Error();
      } else {
        showLegacy();
        return;
      }
      message.textContent = attending ? 'Presença confirmada.' : 'Ausência registrada.';
    } catch {
      message.textContent = 'Não foi possível salvar a resposta. Confira sua conexão e tente novamente.';
    } finally {
      submit.disabled = false;
    }
  };
  overlay.showModal();
}

try {
  if (!validId(id)) throw Error();
  ctx = await F.connect();
  const invite = await F.getDoc(F.doc(ctx.db, 'invites', id));
  if (!invite.exists() || !invite.data().published || invite.data().expiresAt.toMillis() <= Date.now()) throw Error();
  const config = invite.data();
  if (config.video && new URL(config.video,location.origin).href ===
      new URL('/assets/vitrine/passagem-secreta-miguel-v2.mp4',location.origin).href) {
    await import('/c/passagem-secreta/convite.js?v=11');
    const castle = document.createElement('miguel-convite');
    castle.style.cssText = 'max-width:480px;margin:0 auto';
    castle.inviteConfig = {...config, onRsvp:trigger => openRsvp(root,trigger)};
    root.replaceChildren(castle);
  } else {
    mountExperience(root, {...config, onRsvp:openRsvp});
  }
  if (location.hash === '#presenca') openRsvp(root);
} catch {
  root.textContent = 'Convite indisponível ou expirado.';
}
