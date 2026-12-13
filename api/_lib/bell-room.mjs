/* A Bell Live call link for a booked call, made the same way Bell Live makes
   one (bell-live.app server/bell-token-core.mjs): a room name that ends in a
   tag only the host's account can open as host, and a signed guest link.

   Env: BELL_INVITE_SECRET (the same value as INVITE_SECRET in the Bell Live
        Vercel project), BELL_HOST_ID (optional, Elijah's Bell Live user id;
        with it he opens the call as host, without it he joins by the guest
        link like the guest does), BELL_SITE_URL (optional). */

import { createHmac, randomBytes, randomUUID } from 'node:crypto';

const secret = () => process.env.BELL_INVITE_SECRET || '';
export const bellReady = () => !!secret();
const site = () => ((process.env.BELL_SITE_URL || '').match(/^https:\/\/[^\s/]+/) || ['https://bell-live.app'])[0];

const hostTag = (userId, base) => createHmac('sha256', secret()).update(`host.${userId}.${base}`).digest('base64url').slice(0, 12);
const packCard = ({ host, title, guest }) => {
  const t = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
  return Buffer.from(JSON.stringify([t(host, 40), t(title, 80), t(guest, 30)])).toString('base64url');
};
const signCard = (room, exp, card) => createHmac('sha256', secret()).update(`card.${room}.${exp}.${card}`).digest('base64url').slice(0, 24);

/* { room, guestLink, hostLink }; the guest link stays good a month past the call */
export function bellCall({ title, guest, endMs }){
  const slug = String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'intro-call';
  const base = `${slug}-${randomUUID().replace(/-/g, '').slice(0, 5)}`;
  const host = (process.env.BELL_HOST_ID || '').trim();
  const room = `${base}-h${host ? hostTag(host, base) : randomBytes(9).toString('base64url')}`;
  const exp = Math.floor(endMs / 1000) + 30 * 24 * 3600;
  const card = packCard({ host: 'Elijah Rose', title, guest });
  const invite = `${exp}.${signCard(room, exp, card)}.${card}`;
  const roomUrl = `${site()}/demo/room/${encodeURIComponent(room)}`;
  const guestLink = `${roomUrl}?invite=${encodeURIComponent(invite)}`;
  return { room, guestLink, hostLink: host ? roomUrl : guestLink };
}
