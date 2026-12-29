(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap;
  const phone = matchMedia('(max-width:640px)');

  /* the headline refits itself: one size, and the typeface's width axis fills the line */
  const h1 = $('h1');
  const lines = () => phone.matches ? $$('.ln > span', h1) : $$('.ln', h1);
  const width = (el, w) => { el.style.fontVariationSettings = `'wdth' ${w}`; return el.getBoundingClientRect().width; };
  const fit = () => {
    $$('.ln, .ln > span', h1).forEach(e => { e.style.fontVariationSettings = ''; e.style.letterSpacing = ''; });
    const room = h1.clientWidth;
    return lines().map(el => {
      let a = 62, b = 125;
      if (width(el, b) <= room) { const n = el.textContent.length; el.style.letterSpacing = `calc(-.022em + ${((room - width(el, b)) / n).toFixed(2)}px)`; return [el, b]; }
      if (width(el, a) >= room) return [el, a];
      for (let i = 0; i < 9; i++) { const m = (a + b) / 2; width(el, m) > room ? b = m : a = m; }
      width(el, a); return [el, a];
    });
  };
  let seen = 0;
  const refit = () => { if (seen !== innerWidth + 'x' + innerHeight) { seen = innerWidth + 'x' + innerHeight; fit(); } };

  /* the sheet */
  const P = $('#proof'), sheet = $('.sheet', P), raw = $('.raw', P), draft = $('.draft', P), fin = $('.final', P), beam = $('.beam', P), disc = $('.disc', P), lab = $('span', disc);
  const rail = $('.rail', P), say = $('[aria-live]', P), tabs = $$('.tabs button', P), keys = $$('.lead [data-k]');
  const W = JSON.parse($('#wf').textContent);
  fin.innerHTML = draft.innerHTML;
  let i = 0, tl, phase = '';
  const G = window.gsap;
  const step = n => $$('li', rail).forEach((l, k) => l.classList.toggle('on', k === n));
  const small = () => $$('small', rail);
  const set = (p, n) => { phase = p; P.dataset.phase = p; step(n); };
  const r0 = () => disc.offsetWidth / 2 - 1;
  const clip = r => { fin.style.clipPath = `circle(${r}px at var(--x,87%) var(--y,50%))`; };
  const waiting = () => {
    set('review', 2); small()[1].textContent = 'Draft ready'; lab.textContent = 'Approve'; P.classList.remove('is-done');
    say.textContent = `${W[i].steps[1]}. ${W[i].steps[2]}: press Approve.`;
  };
  const done = () => {
    set('done', 3); P.classList.add('is-done'); lab.textContent = 'Replay'; small()[3].textContent = W[i].out;
    say.textContent = `${W[i].steps[3]}. ${W[i].out}.`;
  };
  const load = n => {
    i = n; tl && tl.kill(); P.classList.remove('is-done', 'is-flood');
    tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === n)); keys.forEach((t, k) => t.classList.toggle('on', k === n));
    $$('.r', raw).forEach((e, k) => e.classList.toggle('on', k === n)); [draft, fin].forEach(L => $$('.d', L).forEach((e, k) => e.classList.toggle('on', k === n)));
    $$('li', rail).forEach((l, k) => { $('b', l).textContent = W[n].steps[k]; $('small', l).textContent = k === 0 ? W[n].src : ''; });
  };
  const play = n => {
    load(n);
    if (still) { raw.style.visibility = 'hidden'; draft.style.clipPath = 'none'; disc.style.visibility = 'visible'; rail.style.setProperty('--p', .75); clip(0); waiting(); return; }
    const d = $('.d.on', draft), grow = $$('.bars i', d), wide = $$('.gan i, .path .on', d);
    clip(0); set('in', 0);
    G.set(disc, { autoAlpha: 0, scale: .4 }); G.set(raw, { autoAlpha: 1, clipPath: 'inset(0 0 0 0%)' }); G.set(draft, { clipPath: 'inset(0 100% 0 0)' });
    G.set(rail, { '--p': 0 }); G.set(beam, { opacity: 0, x: 0 });
    tl = G.timeline({ defaults: { ease: 'power3.out' } });
    tl.to(rail, { '--p': .25, duration: .7 }, 0)
      .fromTo($$('.r.on li > *', raw), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, stagger: .05 }, 0)
      .add(() => { set('draft', 1); }, 1.35)
      .to(beam, { opacity: 1, duration: .15 }, 1.35)
      .to(rail, { '--p': .5, duration: 1.5, ease: 'power1.inOut' }, 1.35);
    const q = { v: 0 };
    tl.to(q, { v: 1, duration: 1.5, ease: 'power1.inOut', onUpdate: () => {
      const x = q.v * 100; raw.style.clipPath = `inset(0 0 0 ${x}%)`; draft.style.clipPath = `inset(0 ${100 - x}% 0 0)`; beam.style.transform = `translateX(${q.v * sheet.clientWidth}px)`; } }, 1.35)
      .to(beam, { opacity: 0, duration: .3 }, 2.8).set(raw, { autoAlpha: 0 }, 2.9).set(draft, { clipPath: 'none' }, 2.9);
    grow.length && tl.from(grow, { scaleY: .15, duration: .7, stagger: .07 }, 2.05);
    wide.length && tl.from(wide, { scaleX: 0, transformOrigin: '0 50%', duration: .7, stagger: .09 }, 2.05);
    tl.to(rail, { '--p': .75, duration: .6 }, 2.95).add(waiting, 3.0).to(disc, { autoAlpha: 1, scale: 1, duration: .55, ease: 'back.out(1.6)' }, 3.0);
  };
  const lens = { r: 0 };
  const peek = on => { if (still || phase !== 'review') return; G.to(lens, { r: on ? r0() + 84 : r0(), duration: .45, ease: 'power3.out', overwrite: true, onUpdate: () => phase === 'review' && clip(lens.r) }); };
  disc.addEventListener('pointerenter', e => e.pointerType === 'mouse' && peek(1)); disc.addEventListener('pointerleave', () => peek(0));
  disc.addEventListener('focus', () => disc.matches(':focus-visible') && peek(1)); disc.addEventListener('blur', () => peek(0));
  disc.addEventListener('click', () => {
    if (phase === 'done') return play(i);
    if (phase !== 'review') return;
    if (still) { fin.style.clipPath = 'none'; rail.style.setProperty('--p', 1); return done(); }
    phase = 'flood'; step(3); P.classList.add('is-flood'); G.killTweensOf(lens);
    const far = Math.hypot(sheet.clientWidth, sheet.clientHeight);
    lens.r = Math.max(lens.r, r0());
    tl = G.timeline().to(lens, { r: far, duration: 1, ease: 'power2.inOut', onUpdate: () => clip(lens.r), onComplete: () => { fin.style.clipPath = 'none'; P.classList.remove('is-flood'); done(); } }, 0)
      .to(rail, { '--p': 1, duration: 1, ease: 'power2.inOut' }, 0);
  });
  tabs.forEach((t, k) => t.addEventListener('click', () => play(k)));

  /* first view: the line widens into place once, then the sheet starts */
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load("600 80px Archivo"), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve()).then(() => {
    const f = fit(); seen = innerWidth + 'x' + innerHeight;
    if (still) return play(0);
    f.forEach(([el, w], k) => { const o = { w: 62 }; el.style.fontVariationSettings = "'wdth' 62"; G.to(o, { w, duration: 1.1, delay: .05 + k * .09, ease: 'expo.out', onUpdate: () => { el.style.fontVariationSettings = `'wdth' ${o.w.toFixed(1)}`; } }); });
    G.delayedCall(.35, () => play(0));
  });
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(refit, 120); });

  /* services index */
  const S = $$('.sv[data-svc]');
  const open = (s, on) => { S.forEach(o => { const y = o === s && on; o.classList.toggle('open', y); $('.sv__h', o).setAttribute('aria-expanded', y); if (!y) { const v = $('video', o); v && v.pause(); } }); };
  S.forEach(s => $('.sv__h', s).addEventListener('click', () => {
    const on = !s.classList.contains('open'), y = $('.sv__h', s).getBoundingClientRect().top; open(s, on);
    if (on) setTimeout(() => { const n = $('.sv__h', s).getBoundingClientRect().top; if (n < 0) scrollTo({ top: scrollY + n, behavior: still ? 'auto' : 'smooth' }); }, 580);
  }));
  open(S[0], true);
  $$('.vid').forEach(b => $('.play', b).addEventListener('click', () => { const v = $('video', b); if (!v.src) v.src = v.dataset.src; v.controls = true; b.classList.add('playing'); v.play(); v.focus(); v.onended = () => { b.classList.remove('playing'); v.controls = false; }; }));
  $$('.ags button').forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') !== 'true'; $$('.ags button').forEach(o => o.setAttribute('aria-expanded', o === b && on)); }));

  const bg = $('.bg'), mm = $('#mm');
  const menu = o => { bg.setAttribute('aria-expanded', o); bg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); mm.hidden = !o; };
  bg.addEventListener('click', () => menu(mm.hidden)); mm.addEventListener('click', () => menu(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && !mm.hidden) { menu(false); bg.focus(); } });
  $('.tt').addEventListener('click', () => { const h = document.documentElement; h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark'; });
  window.__proof = { play, get phase() { return phase; }, fit };
})();
