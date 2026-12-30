/* POST /api/agent  { email, agent, optin, company_url }
   The gate in front of the free agents. A visitor gives an email on a card's
   "Try agent" form; once it checks out, this returns the agents'
   instructions (so the page can open them in ChatGPT, Claude or Gemini) and
   emails the visitor a copy of the one they picked, through Sender.net.
   The instructions are bundled with this function (api/_lib/agents.mjs) and
   are never served as public files. Only the opt-in box adds the visitor to
   the marketing group.
   GET /api/agent tells the page if sending is set up.

   Env: SENDER_API_TOKEN, REPORT_FROM_EMAIL (on a domain verified in Sender),
        REPORT_FROM_NAME (optional), SENDER_GROUP_ID (optional, opted-in
        subscribers), HUBSPOT_TOKEN (optional). */

import { TEXT } from './_lib/agents.mjs';

const AGENTS = {
  'content-writer': { name: 'Theo', title: 'Content Marketing Agent' },
  'lead-follow-up': { name: 'Nia', title: 'Lead Follow-up Agent' },
  'campaign-planner': { name: 'Malik', title: 'Campaign Planning Agent' },
  'client-report-writer': { name: 'Mei', title: 'Client Reporting Agent' },
  'brand-voice-editor': { name: 'Lena', title: 'Brand Voice Agent' },
  'market-researcher': { name: 'Ravi', title: 'Market Research Agent' }
};
const SENDER = 'https://api.sender.net/v2';
const HS = 'https://api.hubapi.com/crm/v3/objects/contacts';
const RATE = { windowMs: 60 * 60 * 1000, max: 6 };
const PER_EMAIL = { windowMs: 24 * 60 * 60 * 1000, max: 4 };
const hits = new Map(), sent = new Map();
const FAIL = 'Couldn\'t unlock that right now. Email info@elijahrose.us and I\'ll send it.';

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ready = () => !!(process.env.SENDER_API_TOKEN && process.env.REPORT_FROM_EMAIL);
const senderHeaders = () => ({ authorization: 'Bearer ' + process.env.SENDER_API_TOKEN, 'content-type': 'application/json', accept: 'application/json' });

function limited(map, k, rule, now){
  const list = (map.get(k) || []).filter(t => now - t < rule.windowMs);
  if(list.length >= rule.max){ map.set(k, list); return true; }
  list.push(now); map.set(k, list);
  if(map.size > 5000) map.clear();
  return false;
}

export function GET(){
  /* yes/no only, never the values: is sending set up, is the opt-in list set up */
  return json({ ready: ready(), list: !!process.env.SENDER_GROUP_ID, crm: !!process.env.HUBSPOT_TOKEN });
}

export async function POST(request){
  let b = {};
  try{ b = await request.json(); }catch(e){}
  /* honeypot: people never see or fill this field */
  if(b.company_url) return json({ ok: true });

  const email = String(b.email || '').trim().toLowerCase().slice(0, 254);
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return json({ ok: false, message: 'That email doesn\'t look right. Check it and try again.' }, 400);
  const slug = String(b.agent || '');
  const a = Object.prototype.hasOwnProperty.call(AGENTS, slug) ? AGENTS[slug] : null;
  if(!a) return json({ ok: false, message: FAIL }, 400);

  const now = Date.now();
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'anon';
  if(limited(hits, ip, RATE, now)) return json({ ok: false, message: 'Too many tries. Give it a few minutes.' }, 429);

  const agents = {};
  for(const k of Object.keys(AGENTS)) if(TEXT[k]) agents[k] = TEXT[k];
  if(!agents[slug]) return json({ ok: false, message: FAIL }, 500);

  /* the copy by email: once per address per few tries, and only if Sender is set up */
  /* preview deployments unlock but never email anyone or write to the CRM */
  const live = process.env.VERCEL_ENV === 'production';
  const optin = b.optin === true;
  const mailOk = live && ready() && !limited(sent, email, PER_EMAIL, now);
  const [mail] = await Promise.allSettled([
    mailOk ? send(email, a, agents[slug]) : Promise.reject(new Error(!live ? 'preview' : ready() ? 'per-email limit' : 'email not configured')),
    live && optin && ready() && process.env.SENDER_GROUP_ID ? subscribe(email) : null,
    live ? saveLead(email, a, optin) : null
  ]);
  if(mail.status !== 'fulfilled') console.error('[agent] no copy sent:', mail.reason && mail.reason.message);
  return json({ ok: true, sent: mail.status === 'fulfilled', agents });
}

async function send(email, a, text){
  const subject = 'Your free agent: ' + a.title;
  const html =
    '<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#333;font-size:15px;line-height:1.55">' +
      '<p style="margin:0 0 4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#1B3BFF;font-weight:700">Free agent</p>' +
      '<h1 style="margin:0 0 14px;font-family:Georgia,serif;font-weight:400;font-size:28px;color:#111">' + esc(a.name) + ': ' + esc(a.title) + '</h1>' +
      '<p style="margin:0 0 16px">Paste everything in the box below as your first message in ChatGPT, Claude or Gemini. The agent takes it from there. Want it to use your CRM? Connect the CRM inside ChatGPT or Claude first, or paste an export.</p>' +
      '<pre style="white-space:pre-wrap;word-wrap:break-word;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.55;color:#222;background:#f5f4f0;border:1px solid #e6e6e2;border-radius:12px;padding:16px">' + esc(text) + '</pre>' +
      '<p style="margin:20px 0 0;color:#555">Want it set up for your business? Just reply to this email.<br>Elijah Rose<br><span style="color:#888">Gen AI Developer</span></p>' +
      '<p style="margin:28px 0 0;font-size:11px;color:#999">You\'re getting this because you unlocked this agent on elijahrose.us.</p>' +
    '</div>';
  const plain = a.name + ': ' + a.title + '\n\nPaste everything below as your first message in ChatGPT, Claude or Gemini. Want it to use your CRM? Connect the CRM inside ChatGPT or Claude first, or paste an export.\n\n' + text +
    '\n\nWant it set up for your business? Just reply to this email.\nElijah Rose\nGen AI Developer';
  const body = {
    from: { email: process.env.REPORT_FROM_EMAIL, name: process.env.REPORT_FROM_NAME || 'Elijah Rose' },
    to: { email },
    subject, html, text: plain
  };
  const r = await fetch(SENDER + '/message/send', { method: 'POST', headers: senderHeaders(), body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if(!r.ok || j.success === false) throw new Error('sender ' + r.status + ' ' + JSON.stringify(j).slice(0, 300));
}

async function subscribe(email){
  const r = await fetch(SENDER + '/subscribers', {
    method: 'POST', headers: senderHeaders(),
    body: JSON.stringify({ email, groups: [process.env.SENDER_GROUP_ID] })
  });
  if(!r.ok) console.error('[agent] sender subscribe', r.status, (await r.text()).slice(0, 300));
}

async function saveLead(email, a, optin){
  const token = process.env.HUBSPOT_TOKEN;
  if(!token) return;
  const message = 'Unlocked the free ' + a.title + ' (' + a.name + ') with their email on the portfolio site.\nMarketing opt-in: ' + (optin ? 'YES, asked for new agents' : 'no, agent only');
  const props = { email, message, lifecyclestage: 'lead', hs_lead_status: 'NEW' };
  const auth = { authorization: 'Bearer ' + token, 'content-type': 'application/json' };
  let r = await fetch(HS, { method: 'POST', headers: auth, body: JSON.stringify({ properties: props }) });
  if(r.status === 409){
    const { lifecyclestage, hs_lead_status, ...update } = props;
    r = await fetch(HS + '/' + encodeURIComponent(email) + '?idProperty=email', { method: 'PATCH', headers: auth, body: JSON.stringify({ properties: update }) });
  }
  if(!r.ok) console.error('[agent] hubspot', r.status, (await r.text()).slice(0, 300));
}
