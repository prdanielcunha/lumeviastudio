import { createHash } from 'node:crypto';
import { HttpError } from './core.mjs';

export const rsvpOrigins = new Set([
  'https://lumevia.millionsnest.com',
  'https://mn-lumevia-555464791734.web.app',
  'https://mn-lumevia-555464791734.firebaseapp.com',
]);

export function guestResponse(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).length !== 4 ||
      typeof data.token !== 'string' || !/^[a-f0-9]{64}$/.test(data.token) ||
      typeof data.name !== 'string' || /[\x00-\x1f\x7f]/.test(data.name) ||
      !data.name.trim() || data.name.length > 100 ||
      typeof data.attending !== 'boolean' || !Number.isInteger(data.partySize) ||
      (data.attending ? data.partySize < 1 || data.partySize > 10 : data.partySize !== 0)) {
    throw new HttpError(400, 'Confira o nome e o número de pessoas.');
  }
  return {
    guestId: 'guest-' + createHash('sha256').update(data.token).digest('hex'),
    name: data.name.trim(),
    attending: data.attending,
    partySize: data.partySize,
  };
}

export function makeGuestRsvpStore(db, now = Date.now) {
  return (id, { guestId, ...answer }) => {
    const invite = db.collection('invites').doc(id);
    const response = invite.collection('rsvp').doc(guestId);
    const rate = invite.collection('rsvpRate').doc('current');
    return db.runTransaction(async tx => {
      const [event, current, usage] = await Promise.all([tx.get(invite), tx.get(response), tx.get(rate)]);
      const time = now();
      const eventData = event.data();
      if (eventData?.published !== true || !(eventData.expiresAt?.toMillis?.() > time)) {
        throw new HttpError(404, 'Convite indisponível ou expirado.');
      }
      if (!current.exists) {
        const window = Math.floor(time / 600_000);
        const previous = usage.data();
        const count = previous?.window === window ? previous.count : 0;
        if (count >= 200) throw new HttpError(429, 'Muitas confirmações agora. Tente novamente em alguns minutos.');
        tx.set(rate, { window, count: count + 1 });
      }
      tx.set(response, { ...answer, updatedAt: new Date(time) });
    });
  };
}
