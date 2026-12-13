/* The booking card's real booking.

   GET  /api/book  -> { ready, slots: [iso, ...] }  open 30 minute times
   POST /api/book  { start, name, email, call, tz, company_url }
                   -> { ok, start, link } or { ok:false, message }

   Times come from Elijah's Google Calendar (free/busy), in New York time:
   weekdays, BOOKING_HOURS (default 17:30-20:00), at least 12 hours ahead and
   up to 14 days out, with 15 minutes kept clear around anything already on
   the calendar. A booking is checked again against the calendar right before
   it is saved, and again right after, so two people can't take one time.
   Each booking adds an event to his calendar with a Bell Live link and emails
   the guest and Elijah (production only; previews book with "[Test]" in the
   title and send no email).

   Env: see api/_lib/gcal.mjs and api/_lib/bell-room.mjs, plus
        SENDER_API_TOKEN, REPORT_FROM_EMAIL (already used by /api/lead),
        BOOKING_NOTIFY_EMAIL (optional, default info@elijahrose.us),
        BOOKING_HOURS (optional, "HH:MM-HH:MM" New York time). */

import { gcalReady, busy, createEvent, deleteEvent, bookings } from './_lib/gcal.mjs';
import { bellReady, bellCall } from './_lib/bell-room.mjs';
import { json, clientIp, limiter, cleanText } from './_lib/guard.mjs';

const ZONE = 'America/New_York';
const LEN = 30, STEP = 30, BUFFER = 15, NOTICE_H = 12, AHEAD_D = 14;
const MIN = 60 * 1000;
const CALLS = { agents: 'AI agents strategy call', bell: 'Bell Live intro call', build: 'AI product build scoping call', resources: 'Intro call' };
const SENDER = 'https://api.sender.net/v2';
const FAIL = 'Couldn\'t book that right now. Email info@elijahrose.us and I\'ll set it up.';
const check = limiter('book', { windowMs: 60 * MIN, max: 5, dailyMax: 200 });

const ready = () => gcalReady() && bellReady();
const live = () => process.env.VERCEL_ENV === 'production';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zoneOk = z => { try{ new Intl.DateTimeFormat('en-US', { timeZone: z }); return !!z; }catch(e){ return false; } };

/* ms offset of a zone from UTC at a moment */
function offset(ms, zone){
  const p = {};
  for(const x of new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(ms))) p[x.type] = +x.value;
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / MIN) * MIN;
}
/* a wall clock time in New York -> UTC ms */
function zoned(y, mo, d, h, mi){
  const guess = Date.UTC(y, mo, d, h, mi);
  const first = guess - offset(guess, ZONE);
  return guess - offset(first, ZONE);
}

function hours(){
  const m = String(process.env.BOOKING_HOURS || '17:30-20:00').match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/);
  const open = m ? +m[1] * 60 + +m[2] : 17 * 60 + 30, close = m ? +m[3] * 60 + +m[4] : 20 * 60;
  return close > open ? [open, close] : [17 * 60 + 30, 20 * 60];
}

/* every possible start, before the calendar is checked */
function candidates(now){
  const [open, close] = hours(), out = [];
  const today = new Date(now + offset(now, ZONE));
  for(let i = 0; i <= AHEAD_D; i++){
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i));
    const wd = day.getUTCDay();
    if(wd === 0 || wd === 6) continue;
    for(let t = open; t + LEN <= close; t += STEP){
      const s = zoned(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), Math.floor(t / 60), t % 60);
      if(s >= now + NOTICE_H * 60 * MIN) out.push(s);
    }
  }
  return out;
}
const clear = (s, list) => !list.some(b => b.start < s + (LEN + BUFFER) * MIN && b.end > s - BUFFER * MIN);

export async function GET(){
  if(!ready()) return json({ ready: false });
  try{
    const now = Date.now(), all = candidates(now);
    if(!all.length) return json({ ready: true, slots: [], minutes: LEN });
    const taken = await busy(all[0] - BUFFER * MIN, all[all.length - 1] + (LEN + BUFFER) * MIN);
    return json({ ready: true, minutes: LEN, slots: all.filter(s => clear(s, taken)).map(s => new Date(s).toISOString()) });
  }catch(e){
    console.error('[book] slots', e.message);
    return json({ ready: false });
  }
}

export async function POST(request){
  let b = {};
  try{ b = await request.json(); }catch(e){}
  if(b.company_url) return json({ ok: true });
  if(!ready()) return json({ ok: false, message: FAIL }, 503);
  if(check(clientIp(request))) return json({ ok: false, message: 'Too many tries. Give it a few minutes.' }, 429);

  const name = cleanText(b.name, 60);
  const email = String(b.email || '').trim().toLowerCase().slice(0, 254);
  if(!name) return json({ ok: false, message: 'Add your name.' }, 400);
  if(!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(email)) return json({ ok: false, message: 'That email doesn\'t look right. Check it and try again.' }, 400);
  const title = CALLS[b.call] || CALLS.resources;
  const tz = zoneOk(b.tz) ? b.tz : ZONE;

  const now = Date.now(), start = Date.parse(b.start);
  if(!candidates(now).includes(start)) return json({ ok: false, message: 'That time isn\'t open anymore. Pick another.', stale: true }, 409);
  const end = start + LEN * MIN, from = start - BUFFER * MIN, to = end + BUFFER * MIN;

  try{
    if(!clear(start, await busy(from, to))) return json({ ok: false, message: 'That time was just taken. Pick another.', stale: true }, 409);
    if((await bookings(now, now + 30 * 24 * 60 * MIN, email)).length) return json({ ok: false, message: 'You already have a call booked. Check your email for the link, or email info@elijahrose.us to move it.' }, 409);

    const call = bellCall({ title, guest: name, endMs: end });
    const ev = await createEvent({
      summary: (live() ? '' : '[Test] ') + title + ': ' + name,
      location: call.hostLink,
      description: 'Booked on elijahrose.us\n\nGuest: ' + name + '\nEmail: ' + email + '\n\nJoin on Bell Live:\n' + call.hostLink,
      start: { dateTime: new Date(start).toISOString(), timeZone: ZONE },
      end: { dateTime: new Date(end).toISOString(), timeZone: ZONE },
      transparency: 'opaque',
      reminders: { useDefault: true },
      extendedProperties: { private: { erBooking: '1', erGuest: email } }
    });

    /* two people on the same time at once: the earlier booking keeps it */
    const same = (await bookings(from, to)).sort((x, y) => Date.parse(x.created) - Date.parse(y.created) || (x.id < y.id ? -1 : 1));
    if(same.length > 1 && same[0].id !== ev.id){
      await deleteEvent(ev.id).catch(e => console.error('[book] undo', e.message));
      return json({ ok: false, message: 'That time was just taken. Pick another.', stale: true }, 409);
    }

    if(live() && process.env.SENDER_API_TOKEN && process.env.REPORT_FROM_EMAIL){
      const [g, h] = await Promise.allSettled([guestMail(email, name, title, start, end, tz, call.guestLink), hostMail(name, email, title, start, tz, call.hostLink)]);
      if(g.status !== 'fulfilled') console.error('[book] guest mail', g.reason && g.reason.message);
      if(h.status !== 'fulfilled') console.error('[book] host mail', h.reason && h.reason.message);
    }
    return json({ ok: true, start: new Date(start).toISOString(), link: call.guestLink });
  }catch(e){
    console.error('[book]', e.message);
    return json({ ok: false, message: FAIL }, 502);
  }
}

const when = (ms, tz) => new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(ms));
const gstamp = ms => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');

async function send(to, subject, html, text){
  const r = await fetch(SENDER + '/message/send', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + process.env.SENDER_API_TOKEN, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ from: { email: process.env.REPORT_FROM_EMAIL, name: process.env.REPORT_FROM_NAME || 'Elijah Rose' }, to: { email: to }, subject, html, text })
  });
  const j = await r.json().catch(() => ({}));
  if(!r.ok || j.success === false) throw new Error('sender ' + r.status + ' ' + JSON.stringify(j).slice(0, 300));
}

const wrap = inner => '<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#333;font-size:15px;line-height:1.55">' + inner + '</div>';
const btn = (href, label) => '<a href="' + esc(href) + '" style="display:inline-block;padding:14px 26px;border-radius:999px;background:#1B3BFF;color:#fff;font-weight:700;text-decoration:none">' + esc(label) + '</a>';

function guestMail(email, name, title, start, end, tz, link){
  const at = when(start, tz);
  const add = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: title + ' with Elijah Rose', dates: gstamp(start) + '/' + gstamp(end), details: 'Join on Bell Live: ' + link, location: link });
  const html = wrap(
    '<p style="margin:0 0 4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#1B3BFF;font-weight:700">You\'re booked</p>' +
    '<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:400;font-size:28px;color:#111">' + esc(title) + '</h1>' +
    '<p style="margin:0 0 6px">Hi ' + esc(name.split(' ')[0]) + ', see you ' + esc(at) + '.</p>' +
    '<p style="margin:0 0 22px;color:#555">30 minutes on Bell Live. It opens in your browser, no account needed.</p>' +
    btn(link, 'Join the call') +
    '<p style="margin:18px 0 0"><a href="' + esc(add) + '" style="color:#1B3BFF">Add to Google Calendar</a></p>' +
    '<p style="margin:22px 0 0;color:#555">Need to move it? Email info@elijahrose.us.<br>Elijah Rose</p>');
  const text = 'You\'re booked: ' + title + '\n\nHi ' + name.split(' ')[0] + ', see you ' + at + '.\n30 minutes on Bell Live. It opens in your browser, no account needed.\n\nJoin: ' + link + '\n\nAdd to Google Calendar: ' + add + '\n\nNeed to move it? Email info@elijahrose.us.\nElijah Rose';
  return send(email, 'Booked: ' + title + ', ' + at, html, text);
}

function hostMail(name, email, title, start, tz, link){
  const at = when(start, ZONE);
  const html = wrap(
    '<p style="margin:0 0 4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#1B3BFF;font-weight:700">New booking</p>' +
    '<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:400;font-size:26px;color:#111">' + esc(name) + ', ' + esc(at) + '</h1>' +
    '<p style="margin:0 0 6px">' + esc(title) + '<br>' + esc(email) + '<br><span style="color:#888">Their time zone: ' + esc(tz) + '</span></p>' +
    '<p style="margin:18px 0 0">' + btn(link, 'Open the call') + '</p>' +
    '<p style="margin:18px 0 0;color:#888;font-size:13px">It\'s on your Google Calendar.</p>');
  const text = 'New booking: ' + name + ', ' + at + '\n' + title + '\n' + email + '\nTheir time zone: ' + tz + '\n\nOpen the call: ' + link;
  return send(process.env.BOOKING_NOTIFY_EMAIL || 'info@elijahrose.us', 'New booking: ' + name + ', ' + at, html, text);
}
