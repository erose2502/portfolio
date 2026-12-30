/* The agency page: the report that takes your agency's name and color, the line
   that runs through who does what, and the entrances. Everything plays once and
   then holds still. The page reads the same without this file. */
(function(){
  var g = window.gsap, still = !g || matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg', E = 'expo.out';
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }, $ = function(s, r){ return (r || document).querySelector(s); };
  function el(n, c, p){ var e = document.createElementNS(NS, n); if(c) e.setAttribute('class', c); p.appendChild(e); return e; }
  function put(l){ l.b.style.strokeDasharray = l.n + ' ' + l.n; l.b.style.strokeDashoffset = l.n * (1 - l.p); var m = l.p > .01 && l.p < .99; l.c.style.opacity = m ? 1 : 0; if(m){ var o = l.b.getPointAtLength(l.n * l.p); l.c.setAttribute('cx', o.x); l.c.setAttribute('cy', o.y); } }
  function line(svg, a, b, c, r){ var o = { a: el('path', a, svg), b: el('path', b, svg), c: el('circle', c, svg), p: still ? 1 : 0, n: 1 }; o.c.setAttribute('r', r); return o; }
  function draw(l, d){ l.a.setAttribute('d', d); l.b.setAttribute('d', d); l.n = Math.max(1, l.b.getTotalLength()); put(l); }
  function boxes(root){ var B = root.getBoundingClientRect(), k = B.width / (root.offsetWidth || 1) || 1; return function(e){ var r = e.getBoundingClientRect(); return { l: (r.left - B.left) / k, r: (r.right - B.left) / k, t: (r.top - B.top) / k, b: (r.bottom - B.top) / k, x: ((r.left + r.right) / 2 - B.left) / k, y: ((r.top + r.bottom) / 2 - B.top) / k }; }; }

  /* ── the report ── */
  var box = $('#wl'), svg = $('.wf__l', box), tiles = $$('.wf__c', box), ok = $('.wl__ok > i', box), doc = $('.wl__doc', box), form = $('.wl__f', box), inp = $('#wlName'), names = $$('.wl__n', box), mark = $('.wl__m', box);
  var L = [0, 1, 2, 3, 4].map(function(){ return line(svg, 'wf__l0', 'wf__l1', 'wf__dot', 4); }), HOME = names[0].textContent;
  function route(){
    var R = boxes(box), n = R(ok), d = R(doc), f = R(form), t = tiles.map(R), tall = t[0].b <= d.t + 1 && t[1].l > t[0].r, D;
    svg.setAttribute('viewBox', '0 0 ' + box.offsetWidth + ' ' + box.offsetHeight);
    D = t.map(function(c){ var m; if(tall){ m = (c.b + n.t) / 2; return 'M' + c.x + ' ' + c.b + 'C' + c.x + ' ' + m + ' ' + n.x + ' ' + m + ' ' + (n.x + .1) + ' ' + n.t; } m = (c.r + n.l) / 2; return 'M' + c.r + ' ' + c.y + 'C' + m + ' ' + c.y + ' ' + m + ' ' + n.y + ' ' + n.l + ' ' + (n.y + .1); });
    D.push(tall ? 'M' + n.x + ' ' + n.b + 'L' + (n.x + .1) + ' ' + d.t : 'M' + n.r + ' ' + n.y + 'L' + d.l + ' ' + (n.y + .1));
    D.push(tall ? 'M' + f.x + ' ' + f.t + 'L' + (f.x + .1) + ' ' + d.b : 'M' + f.r + ' ' + f.y + 'L' + d.l + ' ' + (f.y + .1));
    L.forEach(function(l, i){ draw(l, D[i]); });
  }
  function label(v){ v = v || HOME; names.forEach(function(n){ n.textContent = v; }); mark.textContent = (v.trim().charAt(0) || 'Y').toUpperCase(); }
  var hop = null, touched = false;
  /* the name leaves the box and lands on the report */
  function send(){ touched = true; if(still) return; if(hop) hop.kill(); hop = g.timeline().set(L[4], { p: 0 }).to(L[4], { p: 1, duration: .45, ease: 'power1.inOut', onUpdate: function(){ put(L[4]); } }).fromTo(mark, { scale: .8 }, { scale: 1, duration: .6, ease: 'back.out(2.4)' }, .3); }
  inp.addEventListener('input', function(){ label(inp.value.trim()); send(); });
  $$('.wl__s', box).forEach(function(b, i, all){ b.addEventListener('click', function(){ all.forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); box.style.setProperty('--brand', b.dataset.c); send(); }); });
  route(); new ResizeObserver(route).observe(box); if(document.fonts) document.fonts.ready.then(route);

  /* ── the lanes: one line from the client's ask to the client's handover ── */
  var lanes = $('#lanes'), ls = $('.lanes__l', lanes), dots = $$('.lk > i', lanes), items = $$('.lk', lanes);
  ls.innerHTML = '<defs><linearGradient id="lng" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100%" y2="0"><stop offset="0" stop-color="#22BCE6"/><stop offset=".3" stop-color="#8B6BFF"/><stop offset=".7" stop-color="#5B7BFF"/><stop offset="1" stop-color="#22D3EE"/></linearGradient></defs>';
  var way = line(ls, 'a', 'b', '', 5), marks = [];
  function lanesRoute(){
    if(getComputedStyle(ls).display === 'none') return;
    var R = boxes(lanes), p = dots.map(R), d = '', q = el('path', '', ls); ls.setAttribute('viewBox', '0 0 ' + lanes.offsetWidth + ' ' + lanes.offsetHeight); marks = [0];
    /* along the lane, round the corner halfway, down to the next lane: never through a label */
    p.forEach(function(o, i){ if(!i){ d = 'M' + o.x + ' ' + o.y; return; } var a = p[i - 1], m = (a.x + o.x) / 2, k = o.y > a.y ? 1 : -1, r = 24; d += 'H' + (m - r) + 'Q' + m + ' ' + a.y + ' ' + m + ' ' + (a.y + r * k) + 'V' + (o.y - r * k) + 'Q' + m + ' ' + o.y + ' ' + (m + r) + ' ' + o.y + 'H' + o.x; q.setAttribute('d', d); marks.push(q.getTotalLength()); });
    q.remove(); draw(way, d); marks = marks.map(function(m){ return m / way.n; });
  }
  function light(){ items.forEach(function(x, i){ x.classList.toggle('on', way.p >= (marks[i] || 0) - .004); }); }
  lanesRoute(); new ResizeObserver(function(){ lanesRoute(); if(still) light(); }).observe(lanes); if(document.fonts) document.fonts.ready.then(lanesRoute);
  if(still){ items.forEach(function(x){ x.classList.add('on'); }); return; }

  /* ── entrances ── */
  function once(sec, tl, m){ new IntersectionObserver(function(es, o){ if(es[es.length - 1].isIntersecting){ o.disconnect(); tl.play(); } }, { rootMargin: '0px 0px ' + (m || '-28%') + ' 0px' }).observe(sec); return tl; }
  function rise(sec){
    var tl = g.timeline({ paused: true }), rest = $$('[data-r], .hero .lead, .hero__act', sec);
    $$('.t2, h1', sec).forEach(function(h){
      if(!window.SplitText) return;
      var w = SplitText.create(h, { type: 'words', mask: 'words', wordsClass: 'tw', aria: 'auto' }).words;
      tl.fromTo(w, { yPercent: 118, rotation: 3 }, { yPercent: 0, rotation: 0, duration: 1.05, ease: E, stagger: .035 }, 0);
    });
    if(rest.length) tl.fromTo(rest, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: E, stagger: .08, clearProps: 'transform' }, .18);
    var rows = $$('.qa', sec); if(rows.length) tl.fromTo(rows, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .9, ease: E, stagger: .06, clearProps: 'transform,opacity,visibility' }, .35);
    return tl;
  }
  function start(){
    var S = $$('main > section');
    /* the report writes itself, a person approves it, then the name goes on */
    var h = rise(S[0]), bars = $$('.rp__b i', box), nums = $$('.rp__b b', box), txt = $$('.wl__p h3, .wl__p p, .wl__p h4', box), tick = $('.wl__ok u', box), id = [mark, names[0]];
    h.set(id.concat(names[1].parentNode), { autoAlpha: 0 }, 0).set(bars, { scaleY: 0 }, 0).set(nums.concat(txt), { opacity: 0 }, 0).set(tick, { scale: 0 }, 0)
      .fromTo(tiles, { opacity: 0 }, { opacity: 1, duration: .6, ease: 'power3.out', stagger: .12 }, .1);
    [0, 1, 2].forEach(function(i){ h.to(L[i], { p: 1, duration: .7, ease: 'power1.inOut', onUpdate: function(){ put(L[i]); } }, .7 + i * .12); });
    h.to(tick, { scale: 1, duration: .5, ease: 'back.out(2.2)' }, 1.6).to(L[3], { p: 1, duration: .25, ease: 'none', onUpdate: function(){ put(L[3]); } }, 1.8)
      .to(txt, { opacity: 1, duration: .4, stagger: .09 }, 2).to(bars, { scaleY: 1, duration: .7, ease: 'power3.out', stagger: .07 }, 2.2).to(nums, { opacity: 1, duration: .3, stagger: .07 }, 2.5)
      .to(L[4], { p: 1, duration: .5, ease: 'power1.inOut', onUpdate: function(){ if(!touched) put(L[4]); } }, 2.9)
      .to(id, { autoAlpha: 1, duration: .25 }, 3.3).fromTo(mark, { scale: .3 }, { scale: 1, duration: .7, ease: 'back.out(2)' }, 3.3).fromTo(names[0], { clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% 0% -10% 0)', duration: .6, ease: 'power2.out', clearProps: 'clipPath' }, 3.35).to(names[1].parentNode, { autoAlpha: 1, duration: .4 }, 3.6);
    once(S[0], h, '0px');

    var l = rise(S[1]);
    l.fromTo($$('.lane', S[1]), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, ease: E, stagger: .1, clearProps: 'transform' }, .15);
    if(getComputedStyle(ls).display === 'none') l.fromTo(items, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .8, ease: E, stagger: .1, clearProps: 'transform' }, .2).add(function(){ items.forEach(function(x){ x.classList.add('on'); }); }, .5);
    else l.fromTo(items, { opacity: 0 }, { opacity: 1, duration: .5, stagger: .05 }, .5).to(way, { p: 1, duration: 3.4, ease: 'power1.inOut', onUpdate: function(){ put(way); light(); }, onComplete: light }, .8);
    once(S[1], l);

    var o = rise(S[2]), pic = $$('.of__p', S[2]);
    pic.forEach(function(p, i){
      var t = .45 + i * .16, q = function(s){ return $$(s, p); };
      if(q('.up').length) o.fromTo(q('.up'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .8, ease: 'power3.out', stagger: .08 }, t);
      if(q('.ac').length) o.fromTo(q('.ac'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: .8, ease: 'power3.out', stagger: .16 }, t);
      if(q('.pg').length) o.fromTo(q('.pg'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .7, ease: E, stagger: .14 }, t);
      if(q('.in').length) o.fromTo(q('.in'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, ease: E }, t).fromTo(q('.out, .out2'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .6, ease: E, stagger: .12 }, t + .55);
      var ink = q('.cy, .wr, .wh, .bl'); if(ink.length) o.fromTo(ink, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut', stagger: .1, clearProps: 'strokeDasharray,strokeDashoffset' }, t + .4);
    });
    once(S[2], o);
    once(S[3], rise(S[3]));
  }
  if(document.fonts) document.fonts.ready.then(start); else start();

  /* the call buttons open Calendly over the page, as on the home page */
  var wait = null;
  function calendly(){
    if(window.Calendly) return Promise.resolve(window.Calendly);
    if(wait) return wait;
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://assets.calendly.com/assets/external/widget.css'; document.head.appendChild(css);
    wait = new Promise(function(yes, no){ var s = document.createElement('script'); s.src = 'https://assets.calendly.com/assets/external/widget.js'; s.async = true; s.onload = function(){ window.Calendly ? yes(window.Calendly) : no(); }; s.onerror = no; document.head.appendChild(s); setTimeout(no, 6000); });
    wait.catch(function(){ wait = null; }); return wait;
  }
  $$('[data-book]').forEach(function(b){ b.addEventListener('pointerenter', function(){ calendly().catch(function(){}); }, { once: true }); });
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-book]'); if(!b || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
    calendly().then(function(C){ C.initPopupWidget({ url: b.href + '?hide_gdpr_banner=1' }); }).catch(function(){ if(!window.open(b.href, '_blank')) location.href = b.href; });
  });
})();
