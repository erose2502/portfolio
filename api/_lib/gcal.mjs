/* Google Calendar for the booking card, through a service account.

   Elijah shares his calendar with the service account ("Make changes to
   events"), so this can read when he is busy and add booked calls. A service
   account on a personal Gmail can't send Google invites, so guests get their
   confirmation by email from the site instead.

   Env: GOOGLE_SERVICE_ACCOUNT_JSON (the key file's contents, pasted whole),
        BOOKING_CALENDAR_ID (the calendar to book on, usually his Gmail address),
        BOOKING_BUSY_CALENDARS (optional, more calendar ids to treat as busy,
        comma separated; each must be shared with the service account too). */

import { createSign } from 'node:crypto';

const API = 'https://www.googleapis.com/calendar/v3';
let cached = { token: '', exp: 0 };

function account(){
  try{
    const j = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '');
    if(j.client_email && j.private_key) return { email: j.client_email, key: j.private_key.replace(/\\n/g, '\n') };
  }catch(e){}
  return null;
}

export const calendarId = () => (process.env.BOOKING_CALENDAR_ID || '').trim();
export const busyCalendars = () => [calendarId(), ...String(process.env.BOOKING_BUSY_CALENDARS || '').split(',').map(s => s.trim())].filter((v, i, a) => v && a.indexOf(v) === i);
export const gcalReady = () => !!(account() && calendarId());

const b64 = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');

async function token(){
  const now = Math.floor(Date.now() / 1000);
  if(cached.token && cached.exp - 60 > now) return cached.token;
  const a = account();
  if(!a) throw new Error('google not configured');
  const head = b64({ alg: 'RS256', typ: 'JWT' });
  const claim = b64({ iss: a.email, scope: 'https://www.googleapis.com/auth/calendar', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const sig = createSign('RSA-SHA256').update(head + '.' + claim).sign(a.key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + claim + '.' + sig })
  });
  const j = await r.json().catch(() => ({}));
  if(!r.ok || !j.access_token) throw new Error('google token ' + r.status + ' ' + (j.error || ''));
  cached = { token: j.access_token, exp: now + (j.expires_in || 3600) };
  return cached.token;
}

async function call(path, opts = {}){
  const r = await fetch(API + path, {
    method: opts.method || 'GET',
    headers: { authorization: 'Bearer ' + await token(), 'content-type': 'application/json' },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  if(r.status === 204) return {};
  const j = await r.json().catch(() => ({}));
  if(!r.ok) throw Object.assign(new Error('google ' + r.status + ' ' + ((j.error && j.error.message) || '').slice(0, 200)), { status: r.status });
  return j;
}

/* busy periods [{start, end}] in ms across every busy calendar */
export async function busy(fromMs, toMs){
  const ids = busyCalendars();
  const j = await call('/freeBusy', { method: 'POST', body: { timeMin: new Date(fromMs).toISOString(), timeMax: new Date(toMs).toISOString(), items: ids.map(id => ({ id })) } });
  const out = [];
  for(const id of ids){
    const c = (j.calendars || {})[id] || {};
    /* a calendar we can't read counts as fully busy, so nothing is offered on a guess */
    if(c.errors && c.errors.length) throw new Error('freebusy ' + id.slice(0, 3) + '…: ' + c.errors.map(e => e.reason).join(','));
    for(const b of c.busy || []) out.push({ start: Date.parse(b.start), end: Date.parse(b.end) });
  }
  return out;
}

const events = () => '/calendars/' + encodeURIComponent(calendarId()) + '/events';

export const createEvent = body => call(events(), { method: 'POST', body });
export const deleteEvent = id => call(events() + '/' + encodeURIComponent(id), { method: 'DELETE' });

/* events this site booked, optionally only one guest's */
export async function bookings(fromMs, toMs, email){
  const q = new URLSearchParams({ timeMin: new Date(fromMs).toISOString(), timeMax: new Date(toMs).toISOString(), singleEvents: 'true', maxResults: '50' });
  q.append('privateExtendedProperty', 'erBooking=1');
  if(email) q.append('privateExtendedProperty', 'erGuest=' + email);
  const j = await call(events() + '?' + q);
  return (j.items || []).filter(e => e.status !== 'cancelled');
}
