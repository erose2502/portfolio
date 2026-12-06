/* Proposal builder for /plaith, /agents and /build.
   The visitor's choices feed a live proposal (same pricing file the server
   charges from). "Send me this proposal" emails the full proposal and their
   details to Elijah through Formspree; "Accept and pay" sends it too, then
   opens Stripe Checkout for the upfront amount (or, with no Stripe key yet,
   tells them an invoice is coming). */
import { quote, usd, AGENTS, BUILD } from '/assets/pricing.mjs';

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

  const STEPS = {
    plaith: ['Kickoff call: your offer, customers and numbers', 'Week 1: account access, tracking checked, first AI ads made', 'Week 2: ads live, you approve every one first', 'Every week after: new ads tested, winners get the budget'],
    agents: ['Kickoff call: your leads, tools and tone of voice', 'Week 1: agents trained on your business and connected', 'Week 2: test run on real leads, you approve the replies', 'Live, with a weekly report on what they handled'],
    build:  ['Kickoff call: users, must-haves and what can wait', 'Week 1: clickable design you approve', 'Weeks 2 to 5: built in short rounds with a preview each time', 'Launch, plus two weeks of fixes included']
  };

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
    if(service === 'agents' && q.sel.modules.length === 3) return 'One more agent makes it the full crew and takes the bundle from 15% to 20% off.';
    if(service === 'build' && q.sel.features.length >= 5) return 'That is a big first version. I may suggest launching the core first and adding the rest in a second round, so you get users sooner.';
    return '';
  }

  /* prices printed on the option tiles come from the same file */
  $$('[data-agent]', form).forEach(el => { const m = AGENTS.modules[el.dataset.agent]; el.textContent = usd(m.setup) + ' + ' + usd(m.monthly) + '/mo'; });
  $$('[data-type]', form).forEach(el => { el.textContent = 'from ' + usd(BUILD.types[el.dataset.type].base); });
  $$('[data-feat]', form).forEach(el => { el.textContent = '+' + usd(BUILD.features[el.dataset.feat].add); });

  /* deep link from a crew card: /agents?mod=outreach */
  const want = new URLSearchParams(location.search).get('mod');
  if(want){ const box = form.querySelector('input[name="mod"][value="' + want + '"]'); if(box){ $$('input[name="mod"]', form).forEach(i => { i.checked = false; }); box.checked = true; } }

  let q = null;
  function render(){
    q = quote(service, sel());
    const company = (form.company && form.company.value.trim()) || 'your business';
    const name = form.name && form.name.value.trim();
    $('#docTitle').innerHTML = 'Proposal for <em>' + esc(company) + '</em>';
    $('#docFor').textContent = (name ? 'Prepared for ' + name + ', ' : '') + new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' });
    $('#docLines').innerHTML = q.lines.map(l => '<div><span>' + esc(l[0]) + '</span><b>' + usd(l[1]) + (service === 'plaith' ? '/mo' : '') + '</b></div>').join('');
    $('#docUp').textContent = usd(q.upfront);
    $('#docUpL').textContent = q.upfrontLabel;
    if(q.total){ $('#docMoK').textContent = 'Est. total'; $('#docMo').textContent = usd(q.total); $('#docMoL').textContent = 'Balance due on delivery'; }
    else { $('#docMoK').textContent = 'Then monthly'; $('#docMo').textContent = usd(q.monthly); $('#docMoL').textContent = service === 'plaith' ? 'Includes your ad budget, paid to Meta' : 'Hosting, monitoring and tuning'; }
    $('#docSteps').innerHTML = STEPS[service].map(s => '<li>' + esc(s) + '</li>').join('');
    const n = note(q); $('#docNote').hidden = !n; $('#docNote').textContent = n;
    $('#docPay').firstChild.textContent = 'Accept and pay ' + usd(q.upfront) + ' ';
  }
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  const calc = $('#calc'); if(calc){ calc.addEventListener('input', render); calc.addEventListener('change', render); }
  render();

  function valid(){
    let first = null;
    $$('[required]', form).forEach(f => {
      const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(f.value.trim()));
      f.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if(bad && !first) first = f;
    });
    if(first){ first.focus(); first.scrollIntoView({ block:'center', behavior:'smooth' }); $('#docMsg').textContent = 'Add your details on the left first.'; return false; }
    $('#docMsg').textContent = '';
    return true;
  }

  function payload(stage){
    const fd = new FormData(form), data = {};
    for(const [k, v] of fd.entries()) data[k] = data[k] ? data[k] + ', ' + v : v;
    delete data.company_url;
    const text = [q.name, ...q.lines.map(l => l[0] + ': ' + usd(l[1])), 'Upfront: ' + usd(q.upfront) + ' (' + q.upfrontLabel + ')', q.total ? 'Est. total: ' + usd(q.total) : 'Monthly: ' + usd(q.monthly)].join('\n');
    return Object.assign({ _subject: (stage === 'accept' ? 'ACCEPTED proposal: ' : 'Proposal request: ') + q.name + ' (' + (data.company || data.name) + ')', stage, service, proposal: text, selections: JSON.stringify(q.sel), upfront: usd(q.upfront) }, data, src);
  }
  const send = stage => fetch(FORMSPREE, { method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json' }, body: JSON.stringify(payload(stage)) }).then(r => { if(!r.ok) throw 0; });

  function done(title, body){
    $('#docBody').innerHTML = '<div class="doc__done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg><h4>' + esc(title) + '</h4><p>' + esc(body) + '</p></div>';
  }

  $('#docSend').addEventListener('click', e => {
    if(!valid()) return;
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Sending…';
    send('proposal').then(() => done('Proposal sent', 'I have it. You will get my final proposal at ' + form.email.value.trim() + ' within one business day.'))
      .catch(() => { b.disabled = false; b.textContent = 'Send me this proposal'; $('#docMsg').textContent = 'That did not send. Email info@elijahrose.us and I will reply today.'; });
  });

  $('#docPay').addEventListener('click', e => {
    if(!valid() || form.company_url.value) return;
    const b = e.currentTarget; b.disabled = true;
    const label = b.innerHTML; b.textContent = 'Opening secure checkout…';
    const lead = { name: form.name.value, email: form.email.value, phone: form.phone.value, company: form.company.value, website: form.website.value, timeline: form.timeline.value, goals: form.goals.value };
    send('accept').catch(() => {}).then(() => fetch('/api/checkout', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ kind:'proposal', service, sel: q.sel, lead }) }))
      .then(r => r.json().catch(() => ({}))).then(j => {
        if(j.url){ location.href = j.url; return; }
        done('You are in, ' + lead.name.trim().split(' ')[0], 'Your proposal is accepted. The ' + usd(q.upfront) + ' invoice and kickoff steps land in ' + lead.email.trim() + ' within one business day.');
      }).catch(() => { b.disabled = false; b.innerHTML = label; $('#docMsg').textContent = 'Checkout did not open. Your proposal was sent; I will email an invoice.'; });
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
