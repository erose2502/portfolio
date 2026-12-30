/* Free tools on the service pages. Each one is optional: the script looks for
   its form by id and skips it when the page doesn't have it.

   /agents  #tLost   lost-lead calculator (no network, uses the crew picked in the proposal)
            #tMsg    sample outreach message (POST /api/demo-message, 3 a day per visitor)
   /build   #tSpec   idea to one-page spec (POST /api/app-plan), which can fill the proposal

   Everything a server or a visitor sends back is escaped before it is shown. */
import { quote, usd, BUILD } from '/assets/pricing.mjs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const tr = (n, p) => { try{ window.track && window.track(n, p || {}); }catch(e){} };
const num = (el, lo, hi) => { const v = parseFloat(String(el && el.value).replace(/[^0-9.]/g, '')); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; };
const money = n => usd(Math.round(n) * 100);
const stat = (k, v, note) => '<div class="tstat"><small>' + esc(k) + '</small><b>' + esc(v) + '</b>' + (note ? '<span>' + esc(note) + '</span>' : '') + '</div>';
const ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const say = (out, cls, html) => { out.hidden = false; out.className = 'tool__out ' + cls; out.innerHTML = html; };
const busy = (btn, on, label) => { btn.disabled = on; if(on){ btn.dataset.label = btn.innerHTML; btn.textContent = label; } else if(btn.dataset.label) btn.innerHTML = btn.dataset.label; };
const post = (url, body) => fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) })
  .then(r => r.json().catch(() => ({ error:'Something went wrong. Try again in a minute.' })));

/* ── /agents: lost leads ── */
(function lostLeads(){
  const f = $('#tLost'), form = $('#propForm');
  if(!f) return;
  const out = $('.tool__out', f);
  function run(){
    const leads = num(f.leads, 0, 1e6), cold = num(f.cold, 0, 100) / 100, rate = num(f.rate, 0, 100) / 100, sale = num(f.sale, 1, 1e6);
    const lost = Math.round(leads * cold), stake = lost * rate * sale;
    let fee = 0;
    if(form) fee = quote('agents', { modules: $$('input[name="mod"]:checked', form).map(i => i.value), crm: (form.crm || {}).value }).monthly / 100;
    const cover = fee ? Math.ceil(fee / sale) : 0;
    say(out, '', '<div class="tstats">' +
      stat('Leads going cold', lost.toLocaleString('en-US') + ' a month', Math.round(cold * 100) + '% of ' + leads.toLocaleString('en-US')) +
      stat('Sales at stake', money(stake) + ' a month', 'If they closed at your usual ' + Math.round(rate * 100) + '%') +
      stat('In a year', money(stake * 12), 'Same numbers, twelve months') +
      (fee ? stat('Crew pays for itself at', cover + (cover === 1 ? ' extra sale' : ' extra sales') + ' a month', 'Against ' + money(fee) + ' a month for the crew in your proposal') : '') + '</div>' +
      '<p class="tool__note">This is arithmetic on your own numbers, not a promise. It shows what slow or missing replies are worth to you.</p>');
  }
  f.addEventListener('input', run);
  f.addEventListener('submit', e => e.preventDefault());
  if(form){ form.addEventListener('change', run); }
  let seen = false; f.addEventListener('input', () => { if(!seen){ seen = true; tr('Tool used', { tool:'lost-leads' }); } });
  run();
})();

/* ── /agents: one sample message ── */
(function sampleMessage(){
  const f = $('#tMsg');
  if(!f) return;
  const out = $('.tool__out', f), btn = $('button[type="submit"]', f), left = $('#tMsgLeft');
  const showLeft = n => { if(left && typeof n === 'number') left.textContent = n > 0 ? n + (n === 1 ? ' message' : ' messages') + ' left today' : 'No messages left today'; };
  fetch('/api/demo-message').then(r => r.json()).then(j => showLeft(j.left)).catch(() => {});
  f.addEventListener('submit', e => {
    e.preventDefault();
    if(btn.disabled || f.company_url.value) return;
    const site = f.site.value.trim(), offer = f.offer.value.trim();
    if(!site || offer.length < 8){ say(out, 'is-err', '<p>Add the prospect\'s website and a few words on what you sell.</p>'); return; }
    busy(btn, true, 'Riley is reading the site…');
    say(out, 'is-wait', '<p>Reading ' + esc(site.replace(/^https?:\/\//, '')) + ', then writing. This takes about 20 seconds.</p>');
    post('/api/demo-message', { site, offer }).then(j => {
      busy(btn, false);
      showLeft(j.left);
      if(j.error || !j.message){ say(out, 'is-err', '<p>' + esc(j.error || 'Something went wrong. Try again in a minute.') + '</p>'); return; }
      tr('Tool used', { tool:'sample-message' });
      say(out, '', '<div class="tmsg"><div class="tmsg__who"><img src="images/kazi/riley.webp" alt="" width="32" height="32" loading="lazy"><b>Riley found</b></div>' +
        '<p>' + esc(j.signal) + '</p>' + (j.evidence ? '<p class="tmsg__ev">From ' + esc(j.site) + ': ' + esc(j.evidence) + '</p>' : '') + '</div>' +
        '<div class="tmsg"><div class="tmsg__who"><img src="images/kazi/jordan.webp" alt="" width="32" height="32" loading="lazy"><b>Jordan wrote</b></div>' +
        '<p class="tmsg__sub">Subject: ' + esc(j.subject) + '</p><p class="tmsg__body">' + esc(j.message).replace(/\n/g, '<br>') + '</p></div>' +
        '<p class="tool__note">A draft only. Nothing was sent, and in the real setup nothing sends until you approve it.</p>' +
        '<a class="btn btn--sig btn--sm" href="#proposal">Put this crew on my leads ' + ARR + '</a>');
    }).catch(() => { busy(btn, false); say(out, 'is-err', '<p>That didn\'t go through. Check your connection and try again.</p>'); });
  });
})();

/* ── /build: idea to one-page spec ── */
(function ideaSpec(){
  const f = $('#tSpec'), form = $('#propForm');
  if(!f) return;
  const out = $('.tool__out', f), btn = $('button[type="submit"]', f);
  let spec = null;
  f.addEventListener('submit', e => {
    e.preventDefault();
    if(btn.disabled || f.company_url.value) return;
    const idea = f.idea.value.trim(), users = f.users.value.trim();
    if(idea.length < 15){ say(out, 'is-err', '<p>Tell me a bit more: what the app does and who uses it.</p>'); return; }
    busy(btn, true, 'Scoping your idea…');
    say(out, 'is-wait', '<p>Sorting the must-haves from what can wait. This takes about 20 seconds.</p>');
    post('/api/app-plan', { idea, users }).then(j => {
      busy(btn, false);
      if(j.error || !j.spec){ say(out, 'is-err', '<p>' + esc(j.error || 'Something went wrong. Try again in a minute.') + '</p>'); return; }
      spec = j.spec;
      tr('Tool used', { tool:'idea-spec' });
      const type = BUILD.types[spec.type] ? BUILD.types[spec.type].label : 'Web app';
      const feats = spec.features.filter(k => BUILD.features[k]).map(k => BUILD.features[k].label);
      const li = a => a.map(s => '<li>' + esc(s) + '</li>').join('');
      say(out, '', '<div class="tspec"><p class="tool__k">One-page spec</p><h3>' + esc(spec.name) + '</h3><p>' + esc(spec.summary) + '</p>' +
        '<p class="tool__k">First version</p><ol>' + spec.first_version.map(x => '<li><b>' + esc(x.feature) + '</b><span>' + esc(x.why) + '</span></li>').join('') + '</ol>' +
        (spec.later.length ? '<p class="tool__k">Can wait until after launch</p><ul>' + li(spec.later) + '</ul>' : '') +
        (spec.open_questions.length ? '<p class="tool__k">To decide on the call</p><ul>' + li(spec.open_questions) + '</ul>' : '') +
        '<p class="tool__k">What it needs from the price list</p><p>' + esc(type) + (feats.length ? ', with ' + esc(feats.join(', ').toLowerCase()) : ', no add-ons') + '.</p></div>' +
        '<p class="tool__note">A starting point, written by AI from your description. I confirm the real scope with you before any price is final.</p>' +
        (form ? '<button class="btn btn--sig btn--sm" type="button" id="tSpecUse">Use this in my proposal ' + ARR + '</button>' : ''));
    }).catch(() => { busy(btn, false); say(out, 'is-err', '<p>That didn\'t go through. Check your connection and try again.</p>'); });
  });
  out.addEventListener('click', e => {
    if(!e.target.closest('#tSpecUse') || !spec || !form) return;
    $$('input[name="ptype"]', form).forEach(i => { i.checked = i.value === spec.type; });
    $$('input[name="feat"]', form).forEach(i => { i.checked = spec.features.indexOf(i.value) > -1; });
    if(form.users && f.users.value.trim()) form.users.value = f.users.value.trim();
    if(form.goals && !form.goals.value.trim()) form.goals.value = spec.name + ': ' + spec.summary;
    form.dispatchEvent(new Event('input', { bubbles:true }));
    form.dispatchEvent(new Event('change', { bubbles:true }));
    tr('Spec used in proposal');
    $('#proposal').scrollIntoView({ behavior:'smooth', block:'start' });
  });
})();
