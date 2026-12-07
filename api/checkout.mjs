/* POST /api/checkout
   Body: { kind:'proposal', service:'plaith'|'agents'|'build', sel:{...}, lead:{...} }
      or { kind:'product', product }
   Prices come from assets/pricing.mjs (the same file the pages use for the
   live estimate), recomputed here from the selections. The browser never
   sends an amount.

   The homepage has already sent the lead's details to Formspree before
   it calls this, so the lead is captured even if they never pay.

   With no STRIPE_SECRET_KEY the answer is 503 { invoice:true } and the
   page tells the client an invoice is coming by email instead.

   GET /api/checkout            -> { payments: bool }
   GET /api/checkout?session=ID -> { paid, kind, item, name, download? } for /thanks

   Env: STRIPE_SECRET_KEY, SITE_URL (optional public origin). */

import { PRODUCTS, quote, usd } from '../assets/pricing.mjs';

const STRIPE = 'https://api.stripe.com/v1';
const RATE = { windowMs: 10 * 60 * 1000, max: 8 };
const hits = new Map();

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});
const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const emailOk = e => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e);
const key = () => process.env.STRIPE_SECRET_KEY || '';

function limited(ip, now){
  const list = (hits.get(ip) || []).filter(t => now - t < RATE.windowMs);
  if(list.length >= RATE.max){ hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list);
  if(hits.size > 5000) hits.clear();
  return false;
}

async function stripe(path, params, method = 'POST'){
  const body = params ? new URLSearchParams(params).toString() : undefined;
  const r = await fetch(STRIPE + path + (method === 'GET' && body ? '?' + body : ''), {
    method,
    headers: { authorization: 'Bearer ' + key(), 'content-type': 'application/x-www-form-urlencoded' },
    body: method === 'GET' ? undefined : body
  });
  const j = await r.json().catch(() => ({}));
  if(!r.ok) throw new Error((j.error && j.error.message) || ('stripe ' + r.status));
  return j;
}

export async function GET(request){
  const id = new URL(request.url).searchParams.get('session');
  if(!id) return json({ payments: !!key() });
  if(!key() || !/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return json({ paid: false }, 400);
  try{
    const s = await stripe('/checkout/sessions/' + id, null, 'GET');
    const m = s.metadata || {};
    const paid = s.payment_status === 'paid';
    const out = { paid, kind: m.kind, item: m.item, name: m.name, email: s.customer_details && s.customer_details.email };
    if(paid && m.kind === 'product' && PRODUCTS[m.item]) out.download = '/api/download?session=' + encodeURIComponent(id);
    return json(out);
  }catch(err){
    console.error('[checkout] lookup', err.message);
    return json({ paid: false }, 502);
  }
}

export async function POST(request){
  let b = {};
  try{ b = await request.json(); }catch(e){}
  if(b.company_url) return json({ ok: true }); // honeypot

  const now = Date.now();
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'anon';
  if(limited(ip, now)) return json({ ok: false, message: 'Too many tries. Wait a few minutes and try again.' }, 429);

  let line, meta, email, back;
  if(b.kind === 'product'){
    const p = PRODUCTS[b.product];
    if(!p) return json({ ok: false, message: 'That product is not available.' }, 400);
    email = clip(b.email, 254).toLowerCase();
    line = { name: p.name, amount: p.amount };
    meta = { kind: 'product', item: b.product, name: p.name };
    back = '/resources#shop';
  }else{
    const q = quote(b.service, b.sel || {});
    if(!q) return json({ ok: false, message: 'Pick a service first.' }, 400);
    /* Plaith bills its own setup and plan; this site never charges for them. */
    if(b.service === 'plaith') return json({ ok: false, invoice: true, message: 'Plaith bills the setup and plan directly.' }, 409);
    const l = b.lead || {};
    email = clip(l.email, 254).toLowerCase();
    if(!emailOk(email) || !clip(l.name, 120)) return json({ ok: false, message: 'Add your name and email.' }, 400);
    line = { name: q.name, amount: q.upfront, desc: q.upfrontLabel + (q.monthly ? '. Then about ' + usd(q.monthly) + '/mo' : '') + (q.total ? '. Est. total ' + usd(q.total) : '') };
    /* Stripe metadata: 50 keys, 500 chars each. Enough to read the brief from the payment. */
    meta = {
      kind: 'service', item: b.service, name: q.name, sel: clip(JSON.stringify(q.sel), 500),
      client: clip(l.name, 120), phone: clip(l.phone, 40), company: clip(l.company, 120),
      website: clip(l.website, 200), timeline: clip(l.timeline, 60), goals: clip(l.goals, 500)
    };
    back = '/' + b.service;
  }

  if(!key()) return json({ ok: false, invoice: true }, 503);

  const origin = (process.env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '');
  const params = {
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(line.amount),
    'line_items[0][price_data][product_data][name]': line.name,
    success_url: origin + '/thanks?session={CHECKOUT_SESSION_ID}',
    cancel_url: origin + back,
    allow_promotion_codes: 'true',
    'invoice_creation[enabled]': 'true',
    'phone_number_collection[enabled]': meta.kind === 'service' ? 'true' : 'false'
  };
  if(line.desc) params['line_items[0][price_data][product_data][description]'] = line.desc;
  if(emailOk(email)) params.customer_email = email;
  for(const [k, v] of Object.entries(meta)) if(v) params['metadata[' + k + ']'] = v;
  for(const [k, v] of Object.entries(meta)) if(v) params['payment_intent_data[metadata][' + k + ']'] = v;

  try{
    const s = await stripe('/checkout/sessions', params);
    return json({ ok: true, url: s.url });
  }catch(err){
    console.error('[checkout] create', err.message);
    return json({ ok: false, invoice: true, message: 'Payment page did not open. Your details are saved and I will email an invoice.' }, 502);
  }
}
