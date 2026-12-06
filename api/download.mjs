/* GET /api/download?session=cs_...
   Streams a digital product, but only to a Stripe Checkout session that is
   paid and was opened for that product. Files live in api/_lib/products/
   (bundled with the function via vercel.json, never served publicly). */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PRODUCTS } from '../assets/pricing.mjs';

const text = (t, status) => new Response(t, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });

export async function GET(request){
  const id = new URL(request.url).searchParams.get('session') || '';
  const k = process.env.STRIPE_SECRET_KEY;
  if(!k || !/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return text('This download link is not valid.', 404);

  const r = await fetch('https://api.stripe.com/v1/checkout/sessions/' + id, { headers: { authorization: 'Bearer ' + k } });
  const s = await r.json().catch(() => ({}));
  const m = s.metadata || {};
  const p = PRODUCTS[m.item];
  if(!r.ok || s.payment_status !== 'paid' || m.kind !== 'product' || !p) return text('This download link is not valid.', 404);

  try{
    const buf = await readFile(join(process.cwd(), 'api/_lib/products', p.file));
    return new Response(buf, { headers: {
      'content-type': 'application/zip',
      'content-disposition': 'attachment; filename="' + p.file + '"',
      'cache-control': 'private, no-store',
      'x-robots-tag': 'noindex'
    } });
  }catch(err){
    console.error('[download] missing file', p.file);
    return text('The file is being prepared. Email info@elijahrose.us with your receipt and I will send it today.', 503);
  }
}
