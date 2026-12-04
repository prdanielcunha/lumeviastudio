import * as F from '/cloud.js';
import { mountExperience } from '/engine.js';
import { validId } from '/model.js';

const root = document.querySelector('#experience');
const id = location.pathname.split('/').filter(Boolean)[1];
let ctx;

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
      <div class="rsvp-access">
        <p>Entre com o Google para enviar ou alterar sua resposta. No WhatsApp ou Instagram, use o menu do app para abrir este link no Safari ou Chrome se o login estiver bloqueado.</p>
        <button type="button" data-google disabled>Entrar com Google</button>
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
  const google = form.querySelector('[data-google]');
  const access = form.querySelector('.rsvp-access');
  const copyField = form.querySelector('[data-copy-field]');
  const embedded = /Instagram|FBAN|FBAV|WhatsApp/i.test(navigator.userAgent);
  const directLink = new URL(location.pathname, location.origin);
  directLink.hash = 'presenca';
  copyField.querySelector('input').value = directLink.href;

  function updatePartySize() {
    const attending = form.elements.attending.value === 'yes';
    const size = form.elements.partySize;
    size.disabled = !attending;
    if (attending && Number(size.value) < 1) size.value = 1;
  }

  function updateAuth(user) {
    const authenticated = Boolean(user && !user.isAnonymous);
    submit.hidden = !authenticated;
    access.hidden = authenticated;
    google.hidden = embedded;
    google.disabled = false;
  }

  const unsubscribe = F.onAuthStateChanged(ctx.auth, updateAuth);
  form.elements.attending.addEventListener('change', updatePartySize);
  form.querySelector('[data-close]').onclick = () => overlay.close();
  overlay.addEventListener('close', () => {
    unsubscribe();
    overlay.remove();
    trigger?.focus({preventScroll:true});
  }, {once:true});

  form.querySelector('[data-copy]').onclick = async () => {
    try {
      await navigator.clipboard.writeText(directLink.href);
      message.textContent = 'Link copiado. Cole no Safari ou Chrome.';
    } catch {
      copyField.hidden = false;
      const input = copyField.querySelector('input');
      input.focus();
      input.select();
    }
  };

  google.onclick = async () => {
    google.disabled = true;
    message.textContent = 'Abrindo a entrada com Google…';
    try {
      const {user} = await F.signInWithPopup(ctx.auth, new F.GoogleAuthProvider());
      updateAuth(user);
      message.textContent = 'Você já pode enviar a confirmação.';
    } catch {
      message.textContent = 'Não deu para entrar aqui. Copie o link e abra no Safari ou Chrome para confirmar.';
    } finally {
      google.disabled = false;
    }
  };

  form.onsubmit = async event => {
    event.preventDefault();
    const user = ctx.auth.currentUser;
    if (!user || user.isAnonymous) return;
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
      await F.setDoc(F.doc(ctx.db, 'invites', id, 'rsvp', user.uid),
        {name, attending, partySize, updatedAt:F.serverTimestamp()});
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
    await import('/c/passagem-secreta/convite.js?v=8');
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
