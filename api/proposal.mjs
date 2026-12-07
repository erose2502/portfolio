/* POST /api/proposal  { service, sel, stage:'proposal'|'accept', lead:{ name, email, company } }
   Emails the visitor a copy of the proposal they just sent or accepted, so
   they have something in their inbox while they wait for Elijah. The page
   has already sent the full details to Elijah through Formspree; this is
   only the visitor's copy.

   Every amount is recomputed here from the selections (assets/pricing.mjs).
   The browser never sends a price, so the email can't be made to say
   anything the price list doesn't.

   With no Sender key the answer is 200 { ok:true, sent:false } and the page
   simply doesn't claim a copy was emailed.

   GET /api/proposal -> { ready: bool }

   Env: SENDER_API_TOKEN, REPORT_FROM_EMAIL (on a domain verified in Sender),
        REPORT_FROM_NAME (optional), SITE_URL (optional public origin). */

import { quote, usd, STEPS, BOOKING, AGENTS } from '../assets/pricing.mjs';

const SENDER = 'https://api.sender.net/v2';
/* the ER logo and name at the top of every email (the image is served by this site) */
const BRAND = '<table role="presentation" style="border-collapse:collapse;margin:0 0 22px"><tr>' +
  '<td style="padding:0 12px 0 0"><img src="https://www.elijahrose.us/images/email-logo.png" width="44" height="44" alt="Elijah Rose" style="display:block;border-radius:50%;border:1px solid #e6e6e2"></td>' +
  '<td style="font-size:15px;line-height:1.3;color:#111;font-weight:600">Elijah Rose<br><span style="font-weight:400;font-size:13px;color:#888">AI Marketing Developer</span></td></tr></table>';
const RATE = { windowMs: 60 * 60 * 1000, max: 6 };
const PER_EMAIL = { windowMs: 24 * 60 * 60 * 1000, max: 4 };
const hits = new Map(), sentTo = new Map();

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});
const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const ready = () => !!(process.env.SENDER_API_TOKEN && process.env.REPORT_FROM_EMAIL);

function limited(map, k, rule, now){
  const list = (map.get(k) || []).filter(t => now - t < rule.windowMs);
  if(list.length >= rule.max){ map.set(k, list); return true; }
  list.push(now); map.set(k, list);
  if(map.size > 5000) map.clear();
  return false;
}

export function GET(){
  return json({ ready: ready() });
}

export async function POST(request){
  let b = {};
  try{ b = await request.json(); }catch(e){}
  if(b.company_url) return json({ ok: true, sent: false }); // honeypot

  const q = quote(b.service, b.sel || {});
  if(!q) return json({ ok: false, message: 'Pick a service first.' }, 400);
  const l = b.lead || {};
  const email = clip(l.email, 254).toLowerCase(), name = clip(l.name, 120);
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) || !name) return json({ ok: false, message: 'Add your name and email.' }, 400);

  if(!ready()) return json({ ok: true, sent: false });

  const now = Date.now();
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'anon';
  if(limited(hits, ip, RATE, now) || limited(sentTo, email, PER_EMAIL, now)) return json({ ok: true, sent: false });

  const origin = (process.env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '');
  try{
    await send(email, name, clip(l.company, 120), b.service, q, b.stage === 'accept', origin);
    return json({ ok: true, sent: true });
  }catch(err){
    console.error('[proposal] sender', err.message);
    return json({ ok: true, sent: false });
  }
}

/* What the visitor is told about paying, per service. Plaith bills its own
   setup and plan; agents and builds are invoiced by Elijah. */
function payLine(service, q, accepted){
  if(service === 'plaith') return 'Plaith bills the ' + usd(q.upfront) + ' setup and the monthly plan. Your ad budget goes straight to Meta from your own ad account.';
  return accepted
    ? 'Your ' + usd(q.upfront) + ' invoice follows within one business day, and work starts when it is paid.'
    : 'Nothing is charged until you accept. Then ' + usd(q.upfront) + ' is due upfront' + (q.total ? ' and the balance on delivery.' : '.');
}

async function send(email, name, company, service, q, accepted, origin){
  const first = name.split(' ')[0];
  const CAL = BOOKING[service] || BOOKING.default;
  const link = origin + '/' + service + '?p=' + encodeURIComponent(Buffer.from(JSON.stringify(q.sel)).toString('base64'));
  const per = service === 'plaith' ? '/mo' : '';
  const second = q.total ? ['Estimated total', usd(q.total)] : ['Then monthly', usd(q.monthly)];
  const intro = accepted
    ? 'Thanks, ' + first + '. I have your accepted proposal' + (company ? ' for ' + company : '') + ', and you will hear from me within one business day with the kickoff steps.'
    : 'Thanks, ' + first + '. I have your proposal' + (company ? ' for ' + company : '') + ', and I will send the final version within one business day.';
  const pay = payLine(service, q, accepted);
  const steps = STEPS[service] || [];
  const subject = (accepted ? 'Accepted: ' : 'Your proposal: ') + q.name;

  /* PNG copies of the agent avatars, since some mail apps don't show WebP */
  const av = a => a && AGENTS.modules[a] ? '<img src="https://www.elijahrose.us/images/kazi/email/' + a + '.png" width="28" height="28" alt="" style="border-radius:50%;vertical-align:middle;margin-right:10px">' : '';
  const row = (k, v, strong, agent) => '<tr><td style="padding:9px 0;border-top:1px solid #e6e6e2;color:' + (strong ? '#111;font-weight:600' : '#555') + '">' + av(agent) + esc(k) +
    '</td><td style="padding:9px 0;border-top:1px solid #e6e6e2;text-align:right;white-space:nowrap;color:#111' + (strong ? ';font-weight:600' : '') + '">' + esc(v) + '</td></tr>';
  const html =
    '<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#333;font-size:15px;line-height:1.55">' +
      BRAND +
      '<p style="margin:0 0 4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#1B3BFF;font-weight:700">' + (accepted ? 'Proposal accepted' : 'Your proposal') + '</p>' +
      '<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:26px;color:#111">' + esc(q.name) + '</h1>' +
      '<p style="margin:0 0 18px">' + esc(intro) + '</p>' +
      '<table style="width:100%;border-collapse:collapse;font-size:14.5px">' +
        q.lines.map(l => row(l[0], usd(l[1]) + per, false, l[2])).join('') +
        row('Upfront: ' + q.upfrontLabel, usd(q.upfront), true) + row(second[0], second[1], true) +
      '</table>' +
      '<p style="margin:18px 0">' + esc(pay) + '</p>' +
      (steps.length ? '<p style="margin:20px 0 4px;font-weight:600;color:#111">What happens next</p><ol style="margin:0;padding-left:20px;color:#555">' + steps.map(s => '<li style="margin:4px 0">' + esc(s) + '</li>').join('') + '</ol>' : '') +
      '<p style="margin:24px 0"><a href="' + esc(link) + '" style="display:inline-block;background:#1B3BFF;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px">Open this proposal</a>' +
        ' &nbsp; <a href="' + CAL + '" style="color:#1B3BFF">or book a call</a></p>' +
      '<p style="margin:0;color:#555">Questions? Just reply to this email.<br>Elijah Rose<br><span style="color:#888">AI Marketing Developer</span></p>' +
      '<p style="margin:28px 0 0;font-size:11px;color:#999">You are getting this because you built a proposal on elijahrose.us. The amounts are an estimate until I confirm the final proposal.</p>' +
    '</div>';
  const text = intro + '\n\n' + q.name + '\n' + q.lines.map(l => '- ' + l[0] + ': ' + usd(l[1]) + per).join('\n') +
    '\nUpfront (' + q.upfrontLabel + '): ' + usd(q.upfront) + '\n' + second[0] + ': ' + second[1] + '\n\n' + pay + '\n\n' +
    (steps.length ? 'What happens next:\n' + steps.map((s, i) => (i + 1) + '. ' + s).join('\n') + '\n\n' : '') +
    'Open this proposal: ' + link + '\nBook a call: ' + CAL + '\nOr just reply to this email.\n\nElijah Rose\nAI Marketing Developer';

  const r = await fetch(SENDER + '/message/send', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + process.env.SENDER_API_TOKEN, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      from: { email: process.env.REPORT_FROM_EMAIL, name: process.env.REPORT_FROM_NAME || 'Elijah Rose' },
      to: { email, name }, subject, html, text
    })
  });
  const j = await r.json().catch(() => ({}));
  if(!r.ok || j.success === false) throw new Error('sender ' + r.status + ' ' + JSON.stringify(j).slice(0, 300));
}
