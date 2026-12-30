/* Section entrances and the moving pictures (GSAP). The page is complete
   without this file: every picture has a finished still state in the CSS, and
   that is what people with reduced motion get. Loops run only while on screen. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, g = window.gsap;
  var $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches, IO = 'IntersectionObserver' in window;

  /* ── video cards: a still with a play button, and sound from the first press ── */
  $$('.vp').forEach(function(p){
    var v = $('video', p), b = $('.vp__b', p);
    function start(){
      $$('.vp video').forEach(function(o){ if(o !== v) o.pause(); });
      if(!v.getAttribute('src')) v.src = v.getAttribute('data-src');
      v.muted = false; v.controls = true; p.classList.add('is-on');
      var r = v.play(); if(r && r.catch) r.catch(function(){});
      v.focus({ preventScroll: true });
    }
    b.addEventListener('click', start);
    v.addEventListener('click', function(){ if(!p.classList.contains('is-on')) start(); });
    v.addEventListener('ended', function(){ if(document.fullscreenElement === v) document.exitFullscreen(); v.controls = false; p.classList.remove('is-on'); v.removeAttribute('src'); v.load(); });
    if(IO) new IntersectionObserver(function(es){ if(!es[es.length - 1].isIntersecting && !document.fullscreenElement) v.pause(); }, { threshold: .15 }).observe(p);
  });

  /* ── the newest AI: four tabs, one stage ── */
  var nws = $$('.nw'), pan4 = $$('.np'), scn = $$('.scn'), at = 0, tour = null, HOLD = 7;
  function pick(i, byHand){
    if(i !== at){
      at = i;
      nws.forEach(function(n, j){ n.classList.toggle('on', j === i); n.setAttribute('aria-selected', j === i); n.tabIndex = j === i ? 0 : -1; });
      pan4.forEach(function(n, j){ n.classList.toggle('on', j === i); });
      scn.forEach(function(s, j){ s.classList.toggle('on', j === i); });
      turn(nws[i]); if(play) play(i);
    }
    if(byHand && !toured){ if(tour) tour.kill(); tour = null; toured = true; nws.forEach(function(n){ n.classList.add('still'); }); }
  }
  var toured = false, play = null;
  nws.forEach(function(n, i){
    n.addEventListener('click', function(){ pick(i, true); });
    n.addEventListener('keydown', function(e){
      var k = e.key, to = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? nws.length - 1 : null;
      if(to === null) return; e.preventDefault(); to = (to + nws.length) % nws.length; pick(to, true); nws[to].focus({ preventScroll: true });
    });
  });
  /* on a touch screen the stage itself swipes sideways too */
  (function(){
    var st = $('#nst'), x = 0, y = 0; if(!st) return;
    st.addEventListener('touchstart', function(e){ x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    st.addEventListener('touchend', function(e){ var t = e.changedTouches[0], dx = t.clientX - x; if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - y) * 1.6) pick((at + (dx < 0 ? 1 : nws.length - 1)) % nws.length, true); }, { passive: true });
  })();
  /* draw an element's line icon again */
  function turn(root){ if(g && !reduce && root) draw(g.timeline(), root, 0, .6); }

  if(!g || reduce || !IO) return;
  document.documentElement.classList.add('gx');
  if(window.SplitText) g.registerPlugin(SplitText);

  /* helpers */
  var E = 'expo.out';
  function seen(el, on, off, th){ new IntersectionObserver(function(es){ es[es.length - 1].isIntersecting ? on() : off && off(); }, { threshold: th || .35 }).observe(el); }
  function ink(root){ return $$('[pathLength]', root); }
  function draw(tl, root, t, d){ var p = ink(root); if(p.length) tl.fromTo(p, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d || .8, ease: 'power2.inOut', stagger: .08, clearProps: 'strokeDasharray,strokeDashoffset' }, t); return tl; }
  /* a point of light that runs along a path */
  function pulse(svg, path, tl, t, d, back){
    var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 5); dot.setAttribute('class', 'dot'); svg.appendChild(dot);
    var L = path.getTotalLength(), o = { p: 0 };
    g.set(dot, { opacity: 0 });
    tl.fromTo(o, { p: back ? 1 : 0 }, { p: back ? 0 : 1, duration: d, ease: 'power1.inOut', onUpdate: function(){ var q = path.getPointAtLength(o.p * L); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); } }, t)
      .to(dot, { opacity: 1, duration: .15 }, t).to(dot, { opacity: 0, duration: .2 }, t + d - .15);
  }
  function loop(el, make){ var tl = null; seen(el, function(){ if(!tl) tl = make(); tl.play(); }, function(){ if(tl) tl.pause(); }, .2); }

  /* ── every section: headline words rise, then its parts follow ── */
  function words(h){
    if(!window.SplitText) return null;
    return SplitText.create(h, { type: 'words', mask: 'words', wordsClass: 'tw', aria: 'auto' }).words;
  }
  function arrive(sec){
    var hs = $$('.t2, h1', sec), rest = $$('[data-r], .lead, .hero__act', sec).filter(function(x, i, a){ return a.indexOf(x) === i; });
    if(sec.id === 'services' || sec.id === 'work') return;
    var tl = g.timeline({ paused: true });
    hs.forEach(function(h){
      var w = words(h);
      if(w) tl.fromTo(w, { yPercent: 112, rotation: 3 }, { yPercent: 0, rotation: 0, duration: 1.05, ease: E, stagger: .035 }, 0);
      else tl.fromTo(h, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: E }, 0);
    });
    if(rest.length) tl.fromTo(rest, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.05, ease: E, stagger: .09, clearProps: 'transform' }, .18);
    var rows = $$('.nw, .qa', sec);
    if(rows.length) tl.fromTo(rows, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .9, ease: E, stagger: .06, clearProps: 'transform,opacity,visibility' }, .35);
    var st = $('.nst', sec);
    if(st) tl.fromTo(st, { autoAlpha: 0, y: 60, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, ease: E }, .1);
    var sp = $$('.how li', sec); sp.forEach(function(x, i){ tl.call(turn, [x], .4 + i * .18); });
    var gone = false;
    new IntersectionObserver(function(es, o){ if(es[es.length - 1].isIntersecting && !gone){ gone = true; o.disconnect(); tl.play(); } }, { rootMargin: '0px 0px -28% 0px' }).observe(sec);
  }

  /* leaving a section, its content sinks back a little as the next one comes over it */
  var pan = $$('main > section').map(function(s){ return { s: s, el: $('.hero__in, .sec__in', s), p: 0 }; }).filter(function(o){ return o.el; });
  function sink(){
    if(innerWidth < 1021) return;
    pan.forEach(function(o){
      var h = Math.max(o.s.offsetHeight, innerHeight), p = Math.max(0, Math.min(1, (scrollY - o.s.offsetTop - (h - innerHeight)) / innerHeight));
      if(p >= .999) p = 0;
      if(p === o.p) return; o.p = p;
      if(p) g.set(o.el, { y: p * innerHeight * .26, scale: 1 - p * .07, opacity: 1 - p * 1.05 }); else g.set(o.el, { clearProps: 'transform,opacity' });
    });
  }
  addEventListener('scroll', sink, { passive: true });

  /* ── the newest AI pictures ── */
  var scenes = [
    function(s){ /* a team of agents */
      var tl = g.timeline({ paused: true }), sv = $('.beams', s), A = $$('.bm.a', s), B = $$('.bm.b', s), w = $$('.wkr', s), ok = $('.rdy u', s);
      tl.fromTo($('.say', s), { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: .6, ease: E }, 0)
        .fromTo($('.gt.big', s), { autoAlpha: 0, scale: .4 }, { autoAlpha: 1, scale: 1, duration: .9, ease: 'back.out(1.7)' }, .25);
      draw(tl, $('.gt.big', s), .4);
      tl.fromTo(A, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut', stagger: { each: .06, from: 'center' } }, .8)
        .fromTo(w, { autoAlpha: 0, y: 26, scale: .7 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: 'back.out(1.5)', stagger: { each: .07, from: 'center' } }, 1.15);
      A.forEach(function(p, i){ pulse(sv, p, tl, 1.9 + i * .08, .7); draw(tl, w[i], 2.4 + i * .12, .9); tl.fromTo($('.gt', w[i]), { y: 0 }, { y: -7, duration: .4, yoyo: true, repeat: 1, ease: 'power2.out' }, 2.4 + i * .12); });
      tl.fromTo(B, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut', stagger: .06 }, 3.2);
      B.forEach(function(p, i){ pulse(sv, p, tl, 3.6 + i * .06, .6); });
      tl.fromTo($('.rdy', s), { autoAlpha: 0, y: 30, scale: .92 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: E }, 4)
        .fromTo(ok, { '--ok': 0 }, { '--ok': 1, duration: .35 }, 5.1)
        .fromTo(ok, { scale: 1 }, { scale: .93, duration: .12, yoyo: true, repeat: 1 }, 5.02);
      return draw(tl, ok, 5.1, .5);
    },
    function(s){ /* editing by asking */
      var tl = g.timeline({ paused: true }), b = $('.shot__b', s), l = $('.shot__l', s), t = $('.shot__t', s), q = $('.ask__t', s);
      function type(txt, at, d){ var o = { n: 0 }; tl.add(function(){ q.textContent = ''; }, at).to(o, { n: txt.length, duration: d, ease: 'none', onUpdate: function(){ q.textContent = txt.slice(0, Math.round(o.n)); } }, at + .02); }
      tl.set(b, { clipPath: 'inset(0 100% 0 0)' }, 0).set(l, { left: '0%', opacity: 0 }, 0).set(t, { autoAlpha: 0 }, 0)
        .fromTo($('.shot', s), { autoAlpha: 0, scale: .94 }, { autoAlpha: 1, scale: 1, duration: .9, ease: E }, 0)
        .fromTo($('.shot img', s), { scale: 1.12 }, { scale: 1, duration: 6, ease: 'power1.out' }, 0).fromTo(b, { scale: 1.12 }, { scale: 1, duration: 6, ease: 'power1.out' }, 0)
        .fromTo($('.ask', s), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .7, ease: E }, .3);
      type(q.getAttribute('data-a'), .7, 1.1);
      tl.to(l, { opacity: 1, duration: .2 }, 2.1).to(l, { left: '100%', duration: 1.5, ease: 'power2.inOut' }, 2.1).to(b, { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'power2.inOut' }, 2.1).to(l, { opacity: 0, duration: .2 }, 3.5);
      type(q.getAttribute('data-b'), 4, .7);
      tl.fromTo(t, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .9, ease: E }, 5);
      return tl;
    },
    function(s){ /* a report on a schedule */
      var tl = g.timeline({ paused: true }), ln = $('.s1 svg path', s);
      tl.fromTo($('.say', s), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: .6, ease: E }, 0); draw(tl, $('.say', s), .2);
      tl.fromTo($('.s1', s), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, ease: E }, .5)
        .fromTo($$('.bars i', s), { scaleY: 0 }, { scaleY: 1, duration: .8, ease: E, stagger: .08 }, 1)
        .fromTo(ln, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 1.5)
        .fromTo($('.s2', s), { x: 0, y: 0, autoAlpha: 0 }, { x: '3%', y: '-5%', autoAlpha: .72, duration: .8, ease: E }, 2.7)
        .fromTo($('.s3', s), { x: 0, y: 0, autoAlpha: 0 }, { x: '6%', y: '-10%', autoAlpha: .42, duration: .8, ease: E }, 2.82)
        .fromTo($('.rdy', s), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .8, ease: E }, 3.5);
      return draw(tl, $('.rdy u', s), 3.9, .5);
    },
    function(s){ /* talking to the CRM */
      var tl = g.timeline({ paused: true });
      tl.fromTo($('.bub', s), { autoAlpha: 0, y: 24, scale: .9, transformOrigin: '100% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: 'back.out(1.5)' }, .1)
        .fromTo($('.rec', s), { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1, ease: E }, 1);
      $$('.rec p', s).forEach(function(p, i){ var t = 1.9 + i * .7; tl.fromTo(p, { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: .6, ease: E }, t); draw(tl, p, t + .1, .5); });
      return tl;
    }
  ];
  (function(){
    var sec = $('#new'), run = [], live = false; if(!sec) return;
    play = function(i){
      run.forEach(function(t, j){ if(t && j !== i) t.pause(); });
      if(!run[i]) run[i] = scenes[i](scn[i]);
      run[i].restart(); bar(i);
    };
    function bar(i){
      if(tour) tour.kill(); tour = null; if(toured) return;
      var p = $('.nw__p', nws[i]);
      $$('.nw__p').forEach(function(x){ g.set(x, { scaleX: 0 }); });
      tour = g.to(p, { scaleX: 1, duration: HOLD, ease: 'none', onComplete: function(){ pick((i + 1) % nws.length); } });
    }
    seen(sec, function(){ if(live) { if(tour) tour.play(); if(run[at]) run[at].play(); return; } live = true; play(at); }, function(){ if(tour) tour.pause(); if(run[at]) run[at].pause(); }, .4);
    /* resting the pointer here gives more time to read */
    if(fine){
      sec.addEventListener('pointerenter', function(){ if(tour) tour.timeScale(.35); });
      sec.addEventListener('pointerleave', function(){ if(tour) tour.timeScale(1); });
    }
  })();

  /* ── two ways: switch on what exists, or build the piece that fits ── */
  $$('.wst').forEach(function(st){
    var card = st.closest('.way');
    if(st.getAttribute('data-w') === 'ready'){
      var m = $$('.mod', st);
      loop(st, function(){
        var tl = g.timeline({ repeat: -1, repeatDelay: .4 });
        tl.set(m, { '--on': 0 }, 0);
        m.forEach(function(x, i){
          var t = .7 + i * 1.05;
          tl.to(x, { '--on': 1, duration: .45, ease: 'power3.out' }, t).to(x, { y: -8, duration: .5, ease: 'power3.out' }, t).to(x, { y: 0, duration: .9, ease: 'power3.inOut' }, t + .6);
          draw(tl, $('.gt', x), t, .8);
        });
        tl.to(m, { y: -8, duration: .5, ease: 'power2.out', stagger: .06, yoyo: true, repeat: 1 }, 4.1).to(m, { '--on': 0, duration: .5, stagger: .05 }, 6.2);
        return tl;
      });
    }else{
      var ts = $$('.gt.t', st), core = $('.core', st), b = $$('.bm', st), sv = $('.beams', st), from = [[-60, -50], [-80, 40], [60, -50], [80, 40]];
      loop(st, function(){
        var tl = g.timeline({ repeat: -1, repeatDelay: .2 });
        tl.fromTo(ts, { x: function(i){ return from[i][0]; }, y: function(i){ return from[i][1]; }, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1, ease: E, stagger: .09 }, .1)
          .fromTo(core, { scale: .5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.6)' }, .8)
          .fromTo(b, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut', stagger: .07 }, 1.2);
        for(var r = 0; r < 2; r++) b.forEach(function(p, i){ var t = 2.2 + r * 2 + i * .22; pulse(sv, p, tl, t, .8); draw(tl, ts[i], t - .25, .7); });
        [3.2, 5.2].forEach(function(t){ tl.to(core, { scale: 1.1, duration: .3, yoyo: true, repeat: 1, ease: 'power2.out' }, t); draw(tl, core, t, .8); });
        tl.to(ts, { autoAlpha: 0, scale: .8, duration: .5, stagger: .04 }, 7).to([core].concat(b), { autoAlpha: 0, duration: .5 }, 7.1).set(ts, { scale: 1 }, 7.7).set(b, { autoAlpha: 1, strokeDashoffset: 1 }, 7.7);
        return tl;
      });
    }
    if(!fine) return;
    /* the card's edge lights up under the pointer */
    card.addEventListener('pointermove', function(e){ var r = card.getBoundingClientRect(); card.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); card.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); });
  });

  /* ── custom AI apps: the note, then its wireframe, then the working tool, in step with the flow under it ── */
  function grow(tl, a, gap){
    var k = $$('.app__k', a), o = $$('.o', a), c = $$('.c', a), D = .5 + gap, B = D + gap, L = B + gap, live = $('.app__hd em', a), ok = $('.app__ok', a);
    var tall = getComputedStyle($('.app__ln', a)).height !== '2.5px', from = tall ? { scaleY: 0 } : { scaleX: 0 }, to = tall ? { scaleY: 1, duration: .5, ease: 'power2.inOut' } : { scaleX: 1, duration: .5, ease: 'power2.inOut' };
    tl.set(c, { autoAlpha: 0 }, 0).set(k, { backgroundColor: 'rgba(150,164,255,0)' }, 0).set(live, { autoAlpha: 0, scale: .7 }, 0)
      .fromTo($('.app__note', a), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .7, ease: E }, .4)
      .fromTo($('.app__w', a), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .8, ease: E }, D)
      .fromTo($('.app__ln', a), from, to, D - .4)
      .fromTo(o, { opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: .6, ease: 'power2.inOut', stagger: .12 }, D + .25)
      .to(o, { opacity: 0, duration: .35, stagger: .14 }, B + .1).to(k.slice(1), { backgroundColor: 'rgba(150,164,255,.1)', duration: .4, stagger: .14 }, B + .24)
      .to(c, { autoAlpha: 1, duration: .45, stagger: .14 }, B + .1)
      .fromTo($$('.app__bars i', a), { scaleY: 0 }, { scaleY: 1, duration: .7, ease: E, stagger: .07 }, B + .7)
      .to(live, { autoAlpha: 1, scale: 1, duration: .5, ease: 'back.out(2)' }, L + .1).to(ok, { scale: .93, duration: .13, yoyo: true, repeat: 1 }, L + .6);
  }

  /* ── the flow under each service video: work passes from step to step ── */
  $$('.fl').forEach(function(f){
    var li = $$('li', f), svc = f.closest('.svc'), app = $('.app', f.parentNode), gap = app ? 1.9 : .95, tl = null;
    function run(){
      if(!tl){
        tl = g.timeline({ repeat: -1, repeatDelay: app ? 3.4 : 1.4 });
        if(app) grow(tl, app, gap);
        tl.set(li, { '--on': 0, '--go': 0 }, 0);
        li.forEach(function(x, i){
          var t = .5 + i * gap;
          tl.to(x, { '--on': 1, duration: .4, ease: 'power2.out' }, t).fromTo($('.gt', x), { y: 0, scale: 1 }, { y: -6, scale: 1.08, duration: .35, yoyo: true, repeat: 1, ease: 'power2.out' }, t);
          draw(tl, x, t, .7); if(i < li.length - 1) tl.to(x, { '--go': 1, duration: .6, ease: 'power2.inOut' }, t + .4);
        });
      }
      tl.play();
    }
    function sync(){ svc.classList.contains('on') ? run() : tl && tl.pause(); }
    if(app){ run(); tl.pause(.01); }   /* no finished picture flashing by before it starts */
    new MutationObserver(sync).observe(svc, { attributes: true, attributeFilter: ['class'] }); sync();
    seen(f, sync, function(){ if(tl) tl.pause(); }, .1);
  });

  /* ── the route from graphic design to development ── */
  (function(){
    var t = $('#tl'); if(!t) return;
    var path = $('.tl__f', t), it = $$('.tl__i', t), done = false;
    g.set(path, { strokeDashoffset: 1 }); g.set(it, { autoAlpha: 0, y: 40 });
    seen(t, function(){
      if(done) return; done = true;
      var tl = g.timeline();
      tl.to(path, { strokeDashoffset: 0, duration: 2.8, ease: 'power1.inOut' }, .3);
      it.forEach(function(x, i){ var at = .5 + i * .85; tl.to(x, { autoAlpha: 1, y: 0, duration: 1, ease: E }, at).fromTo($('.gt', x), { scale: .6 }, { scale: 1, duration: 1, ease: 'back.out(1.8)' }, at); draw(tl, $('.gt', x), at + .15, 1); });
      var ap = $$('.tl__a a', t); if(ap.length) tl.fromTo(ap, { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(1.8)', stagger: .1 }, 3);
    }, null, .3);
  })();

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function(){ $$('main > section').forEach(arrive); });
})();
