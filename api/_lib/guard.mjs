/* Shared guards for the public hero tools.

   Every tool runs on paid APIs and takes free text from anonymous visitors,
   so each request passes three checks before any money is spent:
   - a per-visitor rate limit (per instance; Fluid compute reuses instances,
     so this absorbs refresh-spam without being a hard global limit)
   - a per-instance daily cap on paid runs, so a burst can't run up the bill
   - for anything that fetches a visitor-supplied URL, a check that the host
     resolves to a public address (no localhost, private ranges or cloud
     metadata endpoints) on every redirect hop */

import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});

export function clientIp(request){
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'anon';
}

/* limiter('app-plan', { windowMs, max, dailyMax }) -> (ip) => null | message */
export function limiter(name, { windowMs, max, dailyMax }){
  const hits = new Map();
  let day = '', dayCount = 0;
  return function check(ip){
    const now = Date.now(), today = new Date(now).toISOString().slice(0, 10);
    if(today !== day){ day = today; dayCount = 0; }
    if(dayCount >= dailyMax) return 'busy';
    const list = (hits.get(ip) || []).filter(t => now - t < windowMs);
    if(list.length >= max){ hits.set(ip, list); return 'rate'; }
    list.push(now); hits.set(ip, list); dayCount++;
    if(hits.size > 5000) hits.clear();
    return null;
  };
}

/* trims, strips control characters and caps length; returns '' when empty */
export function cleanText(v, max){
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function privateV4(ip){
  const p = ip.split('.').map(Number);
  return p[0] === 10 || p[0] === 127 || p[0] === 0 ||
    (p[0] === 169 && p[1] === 254) ||
    (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) ||
    (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
    p[0] >= 224;
}
function privateV6(ip){
  const s = ip.toLowerCase();
  if(s === '::1' || s === '::') return true;
  if(s.startsWith('fc') || s.startsWith('fd') || s.startsWith('fe80')) return true;
  const m = s.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  return m ? privateV4(m[1]) : false;
}

export async function publicHost(hostname){
  const h = hostname.replace(/^\[|\]$/g, '');
  if(!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return false;
  const addrs = isIP(h) ? [{ address: h, family: isIP(h) }] : await lookup(h, { all: true }).catch(() => []);
  if(!addrs.length) return false;
  return addrs.every(a => a.family === 4 ? !privateV4(a.address) : !privateV6(a.address));
}

/* Turns "joespizza.com", "www.joespizza.com/menu" or a full URL into a
   normalized https URL; returns null for anything that isn't a web address. */
export function normalizeSite(raw){
  let s = cleanText(raw, 300);
  if(!s || /\s/.test(s)) return null;
  if(!/^https?:\/\//i.test(s)) s = 'https://' + s;
  let u;
  try{ u = new URL(s); }catch(e){ return null; }
  if(!/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || u.username || u.password) return null;
  if(u.port && u.port !== '80' && u.port !== '443') return null;
  u.hash = '';
  return u;
}

/* GET a visitor-supplied page safely: public hosts only (checked on every
   redirect), a time limit, and a size cap. Returns { url, status, html }. */
export async function safeFetchPage(startUrl, { timeoutMs = 10000, maxBytes = 1_500_000 } = {}){
  let url = new URL(startUrl);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try{
    for(let hop = 0; hop < 4; hop++){
      if(!(await publicHost(url.hostname))) throw new Error('blocked-host');
      const res = await fetch(url, {
        redirect: 'manual', signal: ctrl.signal,
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; ElijahRoseSiteCheck/1.0; +https://www.elijahrose.us)', accept: 'text/html,*/*;q=0.5' }
      });
      if(res.status >= 300 && res.status < 400 && res.headers.get('location')){
        url = new URL(res.headers.get('location'), url);
        if(!/^https?:$/.test(url.protocol)) throw new Error('blocked-host');
        continue;
      }
      const reader = res.body ? res.body.getReader() : null;
      let size = 0; const chunks = [];
      while(reader){
        const { done, value } = await reader.read();
        if(done) break;
        size += value.length;
        if(size > maxBytes){ await reader.cancel(); break; }
        chunks.push(value);
      }
      const html = new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks.map(c => Buffer.from(c))));
      return { url: url.toString(), status: res.status, html };
    }
    throw new Error('too-many-redirects');
  } finally {
    clearTimeout(timer);
  }
}
