/* Hero infographic: what comes in, what AI drafts, what a person approves, what
   comes out. It plays once, stops at the person until someone presses Approve,
   and holds still the rest of the time. The page works without this file: every
   example is already written out in the markup. */
(function(){
  var box = document.getElementById('wf'); if(!box) return;
  var g = window.gsap, still = !g || matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg';
  var $ = function(s, r){ return (r || box).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || box).querySelectorAll(s)); };
  var tabs = $$('.wf__j'), steps = $$('.wf__s'), names = $$('.wf__n b'), ok = $('.wf__b'), okT = $('span', ok), q = $('.wf__q'), live = $('[aria-live]'), svg = $('.wf__l'), node = $('.wf__ai'), sk = $('.wf__sk'), grid = $('.wf__g');
  var sets = [steps[0], steps[1], steps[3]].map(function(s){ return $$('.wf__p', s); }), at = 0, phase = '', heard = false, tl = null, seen = false;

  /* words that can appear one after another, still read as one sentence */
  $$('[data-w="words"]').forEach(function(p){ var t = p.textContent; p.setAttribute('aria-label', t); p.setAttribute('role', 'text'); p.innerHTML = t.split(' ').map(function(w){ return '<span aria-hidden="true">' + w + '</span>'; }).join(' '); });

  /* ── the lines: three from the sources to the AI, one onto the page, one down to the person, one on to the result ── */
  var L = [0, 1, 2, 3, 4, 5].map(function(){ var a = document.createElementNS(NS, 'path'), b = document.createElementNS(NS, 'path'), c = document.createElementNS(NS, 'circle'); a.setAttribute('class', 'wf__l0'); b.setAttribute('class', 'wf__l1'); c.setAttribute('class', 'wf__dot'); c.setAttribute('r', 4); svg.appendChild(a); svg.appendChild(b); svg.appendChild(c); return { a: a, b: b, c: c, p: 0, n: 1 }; });
  function set(l){ l.b.style.strokeDasharray = l.n + ' ' + l.n; l.b.style.strokeDashoffset = l.n * (1 - l.p); var m = l.p > .01 && l.p < .99; l.c.style.opacity = m ? 1 : 0; if(m){ var o = l.b.getPointAtLength(l.n * l.p); l.c.setAttribute('cx', o.x); l.c.setAttribute('cy', o.y); } }
  function route(){
    var B = box.getBoundingClientRect(), k = B.width / (box.offsetWidth || 1) || 1, R = function(e){ var r = e.getBoundingClientRect(); return { l: (r.left - B.left) / k, r: (r.right - B.left) / k, t: (r.top - B.top) / k, b: (r.bottom - B.top) / k, x: ((r.left + r.right) / 2 - B.left) / k, y: ((r.top + r.bottom) / 2 - B.top) / k }; };
    var ch = $$('.wf__c', sets[0][at]).map(R), n = R(node), d = R(steps[1]), a = R(steps[2]), o = R(steps[3]), tall = R(steps[0]).b <= d.t + 1, D = [];
    svg.setAttribute('viewBox', '0 0 ' + box.offsetWidth + ' ' + box.offsetHeight);
    ch.forEach(function(c){ var m; if(tall){ m = (c.b + n.t) / 2; D.push('M' + c.x + ' ' + c.b + 'C' + c.x + ' ' + m + ' ' + n.x + ' ' + m + ' ' + n.x + ' ' + n.t); } else { m = (c.r + n.l) / 2; D.push('M' + c.r + ' ' + c.y + 'C' + m + ' ' + c.y + ' ' + m + ' ' + n.y + ' ' + n.l + ' ' + n.y); } });
    D.push(tall ? 'M' + n.x + ' ' + n.b + 'L' + n.x + ' ' + (d.t + .1) : 'M' + n.r + ' ' + n.y + 'L' + d.l + ' ' + (n.y + .1)); var x = tall ? d.x : d.l + 46; D.push('M' + x + ' ' + d.b + 'L' + x + ' ' + a.t); D.push(tall ? 'M' + x + ' ' + a.b + 'L' + x + ' ' + o.t : 'M' + a.l + ' ' + a.y + 'C' + (a.l + o.r) / 2 + ' ' + a.y + ' ' + (a.l + o.r) / 2 + ' ' + R($('.wf__st', steps[3])).y + ' ' + o.r + ' ' + R($('.wf__st', steps[3])).y);
    L.forEach(function(l, i){ l.a.setAttribute('d', D[i]); l.b.setAttribute('d', D[i]); l.n = Math.max(1, l.b.getTotalLength()); set(l); });
  }
  function lines(a, b, c){ L.forEach(function(l, i){ l.p = i < 4 ? a : i === 4 ? b : c; set(l); }); }

  /* ── state ── */
  function step(n){ steps.forEach(function(s, i){ s.classList.toggle('is-now', i === n - 1); s.classList.toggle('is-done', i < n - 1); if(i === n - 1) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); }); }
  function mode(m){
    phase = m; var say = tabs[at].dataset.steps.split('|'), done = m === 'done'; ok.dataset.m = m; okT.textContent = done ? 'Replay' : 'Approve'; ok.setAttribute('aria-disabled', m === 'run' || m === 'send');
    ok.setAttribute('aria-label', done ? 'Replay the ' + tabs[at].textContent + ' example' : 'Approve: ' + say[2]); q.textContent = m === 'review' ? 'Draft ready' : done || m === 'send' ? 'Approved' : 'Drafting'; q.dataset.m = m;
    if(heard) live.textContent = m === 'review' ? say[0] + ', then ' + say[1] + '. ' + say[2] + ': waiting for you to approve.' : done ? 'Approved. ' + say[3] + '.' : '';
  }
  function show(i){ at = i; tabs.forEach(function(b, k){ b.setAttribute('aria-pressed', k === i); }); names.forEach(function(e, k){ e.textContent = tabs[i].dataset.steps.split('|')[k]; }); sets.forEach(function(s){ s.forEach(function(p, k){ p.classList.toggle('is-on', k === i); }); }); route(); }
  var parts = function(){ var d = sets[1][at]; return { d: d, all: $$('[data-w]', d), words: $$('[data-w="words"] > span', d), plain: $$('[data-w=""]', d), up: $$('[data-w="up"]', d), across: $$('[data-w="across"]', d), card: $$('[data-w="card"]', d), line: $$('[data-w="line"]', d), src: $$('.wf__c', sets[0][at]), spark: $$('.wf__sp path', sets[0][at]), out: sets[2][at] }; };

  function play(){
    if(tl) tl.kill();
    if(still){ lines(1, 1, 0); step(3); mode('review'); steps[3].classList.remove('is-lit'); return; }
    var p = parts(); mode('run'); step(1); lines(0, 0, 0); steps[3].classList.remove('is-lit');
    tl = g.timeline({ paused: !seen });
    /* what comes in */
    tl.set(sk, { autoAlpha: 1 }, 0).set(p.words.concat(p.plain), { opacity: 0 }, 0).set(p.card, { opacity: 0, y: 12 }, 0).set(p.up, { scaleY: 0 }, 0).set(p.across, { scaleX: 0 }, 0).set(p.line, { strokeDasharray: 1, strokeDashoffset: 1 }, 0)
      .fromTo(p.src, { opacity: 0 }, { opacity: 1, duration: .45, ease: 'power2.out', stagger: .14 }, .05);
    if(p.spark.length) tl.fromTo(p.spark, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.out', stagger: .14 }, .2);
    /* AI drafts */
    [0, 1, 2].forEach(function(i){ tl.to(L[i], { p: 1, duration: .75, ease: 'power1.inOut', onUpdate: function(){ set(L[i]); } }, .75 + i * .12); });
    tl.to(L[3], { p: 1, duration: .25, ease: 'none', onUpdate: function(){ set(L[3]); } }, 1.75).add(function(){ step(2); }, 1.55).fromTo(node, { rotation: 0 }, { rotation: 180, duration: 1.1, ease: 'power2.inOut' }, 1.5).to(sk, { autoAlpha: 0, duration: .4 }, 1.6);
    var t = 1.65; tl.to(p.plain, { opacity: 1, duration: .35, stagger: .05 }, t).to(p.words, { opacity: 1, duration: .18, stagger: .045 }, t + .2);
    if(p.card.length) tl.to(p.card, { opacity: 1, y: 0, duration: .5, ease: 'power3.out', stagger: .16 }, t + .45);
    if(p.up.length) tl.to(p.up, { scaleY: 1, duration: .6, ease: 'power3.out', stagger: .07 }, t + .6);
    if(p.across.length) tl.to(p.across, { scaleX: 1, duration: .6, ease: 'power3.out', stagger: .14 }, t + .55);
    if(p.line.length) tl.to(p.line, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut', stagger: .1 }, t + .75);
    /* a person decides */
    var e = Math.max(tl.duration(), t + 1.5); tl.to(L[4], { p: 1, duration: .3, ease: 'none', onUpdate: function(){ set(L[4]); } }, e).add(function(){ step(3); mode('review'); }, e + .3);
  }
  function approve(){
    if(phase !== 'review') return;
    if(still){ lines(1, 1, 1); steps[3].classList.add('is-lit'); step(5); mode('done'); return; }
    if(tl) tl.kill(); var ic = $('.wf__ic path', sets[2][at]); mode('send'); step(4); tl = g.timeline({ paused: !seen });
    tl.to(L[5], { p: 1, duration: .85, ease: 'power1.inOut', onUpdate: function(){ set(L[5]); } }, .1).add(function(){ steps[3].classList.add('is-lit'); }, .85)
      .fromTo(ic, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' }, .85).add(function(){ step(5); mode('done'); }, 1.35);
  }
  function go(i){
    heard = true; if(i === at){ if(phase === 'done') play(); return; }
    if(tl) tl.kill();
    if(still){ show(i); play(); return; }
    var old = [sets[0][at], sets[1][at], sets[2][at]]; mode('run'); tabs.forEach(function(b, k){ b.setAttribute('aria-pressed', k === i); });
    tl = g.timeline({ paused: !seen }).to(old, { opacity: 0, duration: .22, ease: 'power2.in' }).add(function(){ g.set(old, { clearProps: 'opacity' }); show(i); play(); });
  }
  /* the headline follows the tab a visitor picks, and only then. The page ships
     with its own headline; the room for the tallest one is kept, so nothing moves */
  var h1 = document.querySelector('.hero h1'), home = [h1.firstChild.textContent.trim(), $('em', h1).textContent], lines2 = tabs.map(function(b){ return b.dataset.h.split('|'); }), said = home, wait = 0, full = 0;
  function write(el, t){ el.textContent = t[0] + ' '; el.appendChild(document.createElement('em')).textContent = t[1]; }
  function room(){
    h1.style.fontSize = ''; var c = document.createElement('div'), m = 0, st = getComputedStyle(h1), size = full = parseFloat(st.fontSize), W = h1.clientWidth; c.className = 'h1-try'; c.setAttribute('aria-hidden', 'true');
    ['fontFamily', 'fontWeight', 'textWrap'].forEach(function(k){ c.style[k] = st[k]; }); c.style.lineHeight = parseFloat(st.lineHeight) / size; c.style.letterSpacing = parseFloat(st.letterSpacing) / size + 'em';
    h1.parentNode.appendChild(c); [home].concat(lines2).forEach(function(t){ write(c, t); c.lastChild.style.display = 'block';
      /* two lines when a small step down in size makes that possible */
      c.style.fontSize = ''; c.style.fontSize = size + 'px'; c.style.whiteSpace = 'nowrap'; c.style.width = 'max-content'; var k = (W - 2) / c.offsetWidth; t.fit = k > .8; t.k = t.fit ? Math.min(1, Math.floor(k * 1000) / 1000) : 1;
      c.style.whiteSpace = t.fit ? 'nowrap' : ''; c.style.width = W + 'px'; c.style.fontSize = size * t.k + 'px'; m = Math.max(m, c.offsetHeight); });
    c.remove(); h1.style.minHeight = m + 'px'; size1();
  }
  function size1(){ var own = said !== home; h1.style.whiteSpace = own && said.fit ? 'nowrap' : ''; h1.style.fontSize = own && said.k < 1 ? full * said.k + 'px' : ''; }
  function headline(t){
    if(t === said) return; said = t; clearTimeout(wait);
    var put = function(){ h1.removeAttribute('aria-label'); write(h1, t); size1(); };
    if(still){ put(); return; }
    h1.classList.remove('is-in'); h1.classList.add('is-swap', 'is-out');
    wait = setTimeout(function(){ put(); h1.classList.add('is-in'); void h1.offsetWidth; h1.classList.remove('is-out'); wait = setTimeout(function(){ h1.classList.remove('is-swap', 'is-in'); }, 520); }, 170);
  }
  new ResizeObserver(room).observe(h1.parentNode); if(document.fonts) document.fonts.ready.then(room);
  tabs.forEach(function(b, i){ b.addEventListener('click', function(){ headline(lines2[i]); go(i); }); });
  ok.addEventListener('click', function(){ heard = true; if(phase === 'review') approve(); else if(phase === 'done') play(); });

  new ResizeObserver(route).observe(grid); if(document.fonts) document.fonts.ready.then(route);
  show(0); play();
  if(!still) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(tl) tl.paused(!seen); }, { threshold: .15 }).observe(box);
  window.__wf = { go: go, press: function(){ ok.click(); }, get phase(){ return phase; }, get at(){ return at; } };
})();
