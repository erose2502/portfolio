/* Proposal builder for /plaith, /agents and /build.
   The visitor's choices feed a live proposal (same pricing file the server
   charges from). "Send me this proposal" emails the full proposal and their
   details to Elijah through Formspree; "Accept proposal" sends it too, then
   opens Stripe Checkout for the upfront amount when payments are on
   (GET /api/checkout says so), or tells them an invoice is coming. Plaith
   bills its own setup and plan, so /plaith never opens a checkout. After a
   send, /api/proposal emails the visitor their own copy.

   Choices are kept in sessionStorage so a reload or a trip to the FAQ does
   not wipe the form. "Copy link" puts the choices (never the personal
   details) in ?p= so the proposal can be reopened or shared, and "Save as
   PDF" prints a clean copy. */
import { quote, usd, AGENTS, BUILD, STEPS } from '/assets/pricing.mjs';

const FORMSPREE = 'https://formspree.io/f/xqaqodgw';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('#propForm'), doc = $('#propDoc');
if(form && doc){
  const service = form.dataset.service;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

  /* where the visitor came from (set on the homepage) */
  let src = {};
  try{ src = JSON.parse(sessionStorage.getItem('er-src') || '{}') || {}; }catch(e){}
  if(!src.referrer) src.referrer = document.referrer || 'direct';

  const tr = (n, p) => { try{ window.track && window.track(n, Object.assign({ service }, p || {})); }catch(e){} };

  function sel(){
    if(service === 'plaith'){
      const c = $('#calc');
      const pl = c && c.querySelector('input[name="cplan"]:checked'), tm = c && c.querySelector('input[name="cterm"]:checked');
      return {
        plan: pl ? pl.dataset.n.toLowerCase() : 'start',
        term: tm ? ({ '0':'monthly', '0.05':'six', '0.10':'twelve' }[tm.value] || 'monthly') : 'monthly',
        budget: +(($('#calcB') || {}).value || 1000)
      };
    }
    if(service === 'agents') return { modules: $$('input[name="mod"]:checked', form).map(i => i.value), crm: (form.crm || {}).value };
    if(service === 'build') return { type: (form.querySelector('input[name="ptype"]:checked') || {}).value, features: $$('input[name="feat"]:checked', form).map(i => i.value), rush: !!(form.rush && form.rush.checked) };
  }

  function note(q){
    if(service === 'plaith'){
      const b = q.sel.budget, rec = b <= 2000 ? 'start' : b <= 6000 ? 'growth' : 'scale';
      if(rec !== q.sel.plan) return 'At ' + usd(b * 100) + ' a month in ads, most businesses fit the ' + rec[0].toUpperCase() + rec.slice(1) + ' plan. I will confirm which one on kickoff.';
      return '';
    }
    if(service === 'agents' && q.sel.modules.indexOf('jordan') > -1 && q.sel.modules.indexOf('sam') < 0) return 'Add Sam so every draft Jordan writes gets a quality check before it reaches you.';
    if(service === 'agents' && form.leads && form.leads.value === '1,000+') return 'Over 1,000 leads a month is priced with you first. I confirm the monthly fee in your final proposal before you pay anything.';
    if(service === 'agents' && q.sel.modules.length === 3) return 'One more agent makes it the full crew and takes the bundle from 15% to 20% off.';
    if(service === 'build' && q.sel.features.length >= 5) return 'That is a big first version. I may suggest launching the core first and adding the rest in a second round, so you get users sooner.';
    return '';
  }

  /* prices printed on the option tiles come from the same file */
  $$('[data-agent]', form).forEach(el => { const m = AGENTS.modules[el.dataset.agent]; el.textContent = usd(m.setup) + ' + ' + usd(m.monthly) + '/mo'; });
  $$('[data-type]', form).forEach(el => { el.textContent = 'from ' + usd(BUILD.types[el.dataset.type].base); });
  $$('[data-feat]', form).forEach(el => { el.textContent = '+' + usd(BUILD.features[el.dataset.feat].add); });

  /* keep the visitor's choices for this tab */
  const KEY = 'er-prop-' + service, calcEl = $('#calc');
  const fields = () => $$('[name]', form).filter(f => f.name !== 'company_url').concat(calcEl ? $$('input', calcEl) : []);
  const fid = f => (f.name || f.id) + (f.type === 'radio' || f.type === 'checkbox' ? '=' + f.value : '');
  const pokeCalc = () => { if(calcEl) calcEl.dispatchEvent(new Event('input', { bubbles:true })); };
  function save(){
    const o = {};
    fields().forEach(f => { o[fid(f)] = f.type === 'radio' || f.type === 'checkbox' ? f.checked : f.value; });
    try{ sessionStorage.setItem(KEY, JSON.stringify(o)); }catch(e){}
  }
  try{
    const o = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if(o){
      fields().forEach(f => { const v = o[fid(f)]; if(v === undefined) return; if(f.type === 'radio' || f.type === 'checkbox') f.checked = !!v; else f.value = v; });
      pokeCalc();
    }
  }catch(e){}

  /* a shared proposal link: ?p=<base64 of the choices>. Every value is
     matched against the options on the page, so a made-up link changes nothing. */
  const check = (name, vals) => $$('input[name="' + name + '"]', form).forEach(i => { i.checked = vals.indexOf(i.value) > -1; });
  function applySel(s){
    if(!s || typeof s !== 'object') return;
    if(service === 'plaith' && calcEl){
      const pl = $$('input[name="cplan"]', calcEl).find(i => i.dataset.n.toLowerCase() === s.plan);
      const tm = $$('input[name="cterm"]', calcEl).find(i => i.value === ({ monthly:'0', six:'0.05', twelve:'0.10' })[s.term]);
      if(pl) pl.checked = true;
      if(tm) tm.checked = true;
      const bIn = $('#calcB'); if(bIn && isFinite(+s.budget)) bIn.value = +s.budget;
      pokeCalc();
    }
    if(service === 'agents'){
      const mods = (Array.isArray(s.modules) ? s.modules : []).filter(m => AGENTS.modules[m]);
      if(mods.length) check('mod', mods);
      if(form.crm && [...form.crm.options].some(o => o.value === s.crm)) form.crm.value = s.crm;
    }
    if(service === 'build'){
      if(BUILD.types[s.type]) check('ptype', [s.type]);
      check('feat', (Array.isArray(s.features) ? s.features : []).filter(f => BUILD.features[f]));
      if(form.rush) form.rush.checked = s.rush === true;
    }
  }
  const qs = new URLSearchParams(location.search);
  if(qs.get('p')){ try{ applySel(JSON.parse(atob(qs.get('p')))); }catch(e){} }

  /* deep link from a crew card: /agents?mod=riley */
  const want = qs.get('mod');
  if(want){ const box = form.querySelector('input[name="mod"][value="' + want + '"]'); if(box){ $$('input[name="mod"]', form).forEach(i => { i.checked = false; }); box.checked = true; } }

  /* Plaith bills its own setup; agents and builds are invoiced by Elijah, or
     paid by card once Stripe is switched on. */
  let payments = false;
  const payNow = () => payments && service !== 'plaith';
  const fine = () => service === 'plaith'
    ? 'Accepting charges nothing on this page. Plaith bills the setup and plan, and I email your kickoff steps within one business day.'
    : payNow() ? 'Secure card checkout by Stripe. Work starts as soon as the payment clears.'
    : 'Accepting charges nothing on this page. Your invoice arrives by email within one business day and work starts when it is paid.';

  /* the agent's avatar, for a quote line that belongs to one */
  const av = l => l[2] && AGENTS.modules[l[2]] ? '<img class="doc__av" src="/images/kazi/' + l[2] + '.webp" alt="" width="28" height="28">' : '';

  let q = null;
  function render(){
    q = quote(service, sel());
    const company = (form.company && form.company.value.trim()) || 'your business';
    const name = form.name && form.name.value.trim();
    $('#docTitle').innerHTML = 'Proposal for <em>' + esc(company) + '</em>';
    $('#docFor').textContent = (name ? 'Prepared for ' + name + ', ' : '') + new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' });
    $('#docLines').innerHTML = q.lines.map(l => '<div><span>' + av(l) + esc(l[0]) + '</span><b>' + usd(l[1]) + (service === 'plaith' ? '/mo' : '') + '</b></div>').join('');
    $('#docUp').textContent = usd(q.upfront);
    $('#docUpL').textContent = q.upfrontLabel;
    if(q.total){ $('#docMoK').textContent = 'Est. total'; $('#docMo').textContent = usd(q.total); $('#docMoL').textContent = 'Balance due on delivery'; }
    else { $('#docMoK').textContent = 'Then monthly'; $('#docMo').textContent = usd(q.monthly); $('#docMoL').textContent = service === 'plaith' ? 'Includes your ad budget, paid to Meta' : 'Hosting, monitoring and tuning'; }
    $('#docSteps').innerHTML = STEPS[service].map(s => '<li>' + esc(s) + '</li>').join('');
    const n = note(q); $('#docNote').hidden = !n; $('#docNote').textContent = n;
    $('#docPay').firstChild.textContent = payNow() ? 'Accept and pay ' + usd(q.upfront) + ' ' : 'Accept proposal ';
    const f = $('#docFine'); if(f) f.textContent = fine();
    if(bar){
      bar.querySelector('[data-up]').textContent = usd(q.upfront);
      bar.querySelector('[data-mok]').textContent = q.total ? 'Est. total' : 'Monthly';
      bar.querySelector('[data-mo]').textContent = usd(q.total || q.monthly);
    }
  }

  /* On phones the proposal sits under a long form, so a slim bar keeps the
     price in view while they choose and jumps to the proposal. */
  let bar = null;
  if('IntersectionObserver' in window){
    bar = document.createElement('div');
    bar.className = 'pbar'; bar.hidden = true;
    bar.innerHTML = '<span><small>Upfront</small><b data-up></b></span><span><small data-mok>Monthly</small><b data-mo></b></span><a class="btn btn--sig btn--sm" href="#propDoc">Review</a>';
    document.body.appendChild(bar);
    const seen = { form:false, doc:false };
    const io = new IntersectionObserver(es => {
      es.forEach(e => { seen[e.target === form ? 'form' : 'doc'] = e.isIntersecting; });
      bar.hidden = !(seen.form && !seen.doc);
    });
    io.observe(form); io.observe(doc);
  }

  /* an agents proposal needs at least one agent */
  form.addEventListener('change', e => {
    if(e.target.name !== 'mod') return;
    const none = !$$('input[name="mod"]:checked', form).length;
    if(none) e.target.checked = true;
    $('#docMsg').textContent = none ? 'Keep at least one agent in the proposal.' : '';
  });
  let started = false;
  form.addEventListener('input', () => { save(); if(!started){ started = true; tr('Proposal started'); } });
  form.addEventListener('change', save);
  if(calcEl) calcEl.addEventListener('input', save);
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  if(calcEl){ calcEl.addEventListener('input', render); calcEl.addEventListener('change', render); }
  render();
  fetch('/api/checkout').then(r => r.json()).then(j => { payments = !!(j && j.payments); render(); }).catch(() => {});

  /* ── keep a copy: link and PDF ── */
  const link = () => location.origin + location.pathname + '?p=' + encodeURIComponent(btoa(JSON.stringify(q.sel)));
  const flash = (b, t) => { const s = b.querySelector('span'), was = s.textContent; s.textContent = t; setTimeout(() => { s.textContent = was; }, 1800); };
  const copyB = $('#docCopy'), pdfB = $('#docPdf');
  if(copyB) copyB.addEventListener('click', () => {
    const url = link();
    const ok = () => { flash(copyB, 'Link copied'); tr('Proposal link copied'); };
    const manual = () => { try{ window.prompt('Copy this link:', url); }catch(e){} };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, manual); else manual();
  });
  function sheet(){
    let el = $('#printDoc');
    if(!el){ el = document.createElement('div'); el.id = 'printDoc'; document.body.appendChild(el); }
    const company = (form.company && form.company.value.trim()) || '', name = form.name && form.name.value.trim();
    const second = q.total ? ['Estimated total', usd(q.total), 'Balance due on delivery'] : ['Then monthly', usd(q.monthly), $('#docMoL').textContent];
    el.innerHTML =
      '<p class="pd__k"><img src="/images/email-logo.png" alt="" width="36" height="36">Proposal · Elijah Rose</p>' +
      '<h1>' + esc(q.name) + '</h1>' +
      '<p class="pd__for">' + esc([company && 'For ' + company, name && (company ? 'prepared for ' : 'Prepared for ') + name, new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })].filter(Boolean).join(', ')) + '</p>' +
      '<table>' + q.lines.map(l => '<tr><td>' + av(l) + esc(l[0]) + '</td><td>' + usd(l[1]) + (service === 'plaith' ? '/mo' : '') + '</td></tr>').join('') +
        '<tr class="pd__t"><td>Upfront<small>' + esc(q.upfrontLabel) + '</small></td><td>' + usd(q.upfront) + '</td></tr>' +
        '<tr class="pd__t"><td>' + second[0] + '<small>' + esc(second[2]) + '</small></td><td>' + second[1] + '</td></tr></table>' +
      '<h2>What happens next</h2><ol>' + STEPS[service].map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
      '<p class="pd__n">' + esc(service === 'plaith' ? 'Plaith bills the setup and the monthly plan. Your ad budget goes to Meta from your own ad account.' : 'This is an estimate. I confirm the final proposal with you before anything is invoiced.') + '</p>' +
      '<p class="pd__f">Elijah Rose · info@elijahrose.us · elijahrose.us<br>' + esc(link()) + '</p>';
  }
  if(pdfB) pdfB.addEventListener('click', () => { sheet(); tr('Proposal PDF'); window.print(); });

  function valid(){
    let first = null;
    $$('[required]', form).forEach(f => {
      const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(f.value.trim()));
      f.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if(bad && !first) first = f;
    });
    if(first){ first.focus(); first.scrollIntoView({ block:'center', behavior:'smooth' }); $('#docMsg').textContent = 'Add your name and email first.'; return false; }
    $('#docMsg').textContent = '';
    return true;
  }

  const lead = () => ({ name: form.name.value, email: form.email.value, phone: form.phone.value, company: form.company.value, website: form.website.value, timeline: form.timeline.value, goals: form.goals.value });
  function payload(stage){
    const fd = new FormData(form), data = {};
    for(const [k, v] of fd.entries()) data[k] = data[k] ? data[k] + ', ' + v : v;
    delete data.company_url;
    const text = [q.name, ...q.lines.map(l => l[0] + ': ' + usd(l[1])), 'Upfront: ' + usd(q.upfront) + ' (' + q.upfrontLabel + ')', q.total ? 'Est. total: ' + usd(q.total) : 'Monthly: ' + usd(q.monthly)].join('\n');
    return Object.assign({ _subject: (stage === 'accept' ? 'ACCEPTED proposal: ' : 'Proposal request: ') + q.name + ' (' + (data.company || data.name) + ')', stage, service, proposal: text, selections: JSON.stringify(q.sel), link: link(), upfront: usd(q.upfront) }, data, src);
  }
  const send = stage => fetch(FORMSPREE, { method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json' }, body: JSON.stringify(payload(stage)) }).then(r => { if(!r.ok) throw 0; });
  /* the visitor's own copy; resolves true only when an email really went out */
  const copyTo = stage => fetch('/api/proposal', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ service, sel: q.sel, stage, lead: lead() }) })
    .then(r => r.json()).then(j => !!(j && j.sent)).catch(() => false);

  function done(title, body){
    $('#docBody').innerHTML = '<div class="doc__done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg><h4>' + esc(title) + '</h4><p>' + esc(body) + '</p></div>';
    try{ sessionStorage.removeItem(KEY); }catch(e){}
  }
  const inbox = got => got ? ' A copy is in your inbox now.' : '';

  $('#docSend').addEventListener('click', e => {
    if(!valid() || form.company_url.value) return;
    const b = e.currentTarget, label = b.innerHTML; b.disabled = true; b.textContent = 'Sending…';
    const mail = form.email.value.trim();
    send('proposal').then(() => copyTo('proposal')).then(got => {
      tr('Proposal sent', { upfront: usd(q.upfront) });
      done('Proposal sent', 'I have it. You will get my final proposal at ' + mail + ' within one business day.' + inbox(got));
    }).catch(() => { b.disabled = false; b.innerHTML = label; $('#docMsg').textContent = 'That did not send. Email info@elijahrose.us and I will reply today.'; });
  });

  $('#docPay').addEventListener('click', e => {
    if(!valid() || form.company_url.value) return;
    const b = e.currentTarget, label = b.innerHTML; b.disabled = true; b.textContent = 'Sending…';
    const l = lead(), first = l.name.trim().split(' ')[0], mail = l.email.trim();
    let sent = true;
    const checkout = () => payNow()
      ? fetch('/api/checkout', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ kind:'proposal', service, sel: q.sel, lead: l }) }).then(r => r.json()).catch(() => ({}))
      : Promise.resolve({});
    send('accept').catch(() => { sent = false; }).then(checkout).then(j => {
      if(j.url){ tr('Proposal accepted', { upfront: usd(q.upfront), pay: 'stripe' }); location.href = j.url; return; }
      if(!sent) throw 0;
      tr('Proposal accepted', { upfront: usd(q.upfront), pay: service === 'plaith' ? 'plaith' : 'invoice' });
      return copyTo('accept').then(got => done('You are in, ' + first, service === 'plaith'
        ? 'Your proposal is accepted. Plaith bills the ' + usd(q.upfront) + ' setup, and I email your kickoff steps to ' + mail + ' within one business day.' + inbox(got)
        : 'Your proposal is accepted. The ' + usd(q.upfront) + ' invoice and kickoff steps land in ' + mail + ' within one business day.' + inbox(got)));
    }).catch(() => { b.disabled = false; b.innerHTML = label; $('#docMsg').textContent = 'That did not go through. Email info@elijahrose.us and I will reply today.'; });
  });

  /* promo video sound toggle on agents/build heads */
  const snd = $('.shead__snd'), v = $('.shead__vid video');
  if(snd && v) snd.addEventListener('click', () => {
    const on = snd.getAttribute('aria-pressed') !== 'true';
    snd.setAttribute('aria-pressed', on); snd.setAttribute('aria-label', on ? 'Mute sound' : 'Turn sound on');
    v.muted = !on; if(on){ v.currentTime = 0; v.play().catch(() => {}); }
  });
  if(v && matchMedia('(max-aspect-ratio: 1/1)').matches && v.dataset.m){ v.src = v.dataset.m; v.poster = v.dataset.pm || v.poster; }
}
