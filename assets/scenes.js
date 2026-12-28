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

  /* ── the newest AI: four jobs, one picture each ── */
  var nws = $$('.nw'), scn = $$('.scn'), at = 0, tour = null, HOLD = 7;
  function pick(i, byHand){
    if(i === at && byHand !== 'first') return stopTour(byHand);
    at = i;
    nws.forEach(function(n, j){ n.classList.toggle('on', j === i); $('button', n).setAttribute('aria-expanded', j === i); });
    scn.forEach(function(s, j){ s.classList.toggle('on', j === i); });
    if(play) play(i);
    stopTour(byHand);
  }
  function stopTour(byHand){ if(byHand === true){ if(tour) tour.kill(); tour = null; toured = true; nws.forEach(function(n){ n.classList.add('still'); }); } }
  var toured = false, play = null;
  nws.forEach(function(n, i){ $('button', n).addEventListener('click', function(){ pick(i, true); }); });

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
    if(rows.length) tl.fromTo(rows, { autoAlpha: 0, x: -26 }, { autoAlpha: 1, x: 0, duration: .9, ease: E, stagger: .07, clearProps: 'transform' }, .2);
    var st = $('.new__st', sec);
    if(st) tl.fromTo(st, { autoAlpha: 0, scale: .93, rotationY: -9, transformPerspective: 1400, transformOrigin: '100% 50%' }, { autoAlpha: 1, scale: 1, rotationY: 0, duration: 1.3, ease: E, clearProps: 'transform' }, .15);
    var gone = false;
    new IntersectionObserver(function(es, o){ if(es[es.length - 1].isIntersecting && !gone){ gone = true; o.disconnect(); tl.play(); } }, { rootMargin: '0px 0px -28% 0px' }).observe(sec);
  }

  /* leaving a section, its content sinks back a little as the next one comes over it */
  var pan = $$('main > section').map(function(s){ return { s: s, el: $('.hero__in, .sec__in', s), p: 0 }; }).filter(function(o){ return o.el; });
  function sink(){
    if(innerWidth < 1021) return;
    pan.forEach(function(o){
      var h = o.s.offsetHeight, p = Math.max(0, Math.min(1, (scrollY - o.s.offsetTop - (h - innerHeight)) / innerHeight));
      if(p >= .999) p = 0;
      if(p === o.p) return; o.p = p;
      if(p) g.set(o.el, { y: p * innerHeight * .26, scale: 1 - p * .07, opacity: 1 - p * 1.05 }); else g.set(o.el, { clearProps: 'transform,opacity' });
    });
  }
  addEventListener('scroll', sink, { passive: true });

  /* ── hero: the layers come together, then the top one names what is new ── */
  function hero(){
    var fv = $('#fv'); if(!fv) return;
    var ai = $('.fv__ai', fv), keys = $$('.fv__k', fv), ups = $$('.fv__u', fv), T = $('#fvT'), lit = $$('.fv__t', fv), side = $$('.fv__line', fv), sp = $('.fv__s', fv);
    var inn = g.timeline();
    inn.fromTo($('.fv__base', fv), { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: E }, .15)
      .fromTo([2, 0, 3, 1].map(function(i){ return keys[i]; }), { x: -26, y: -26, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .8, ease: E, stagger: .09 }, .45)
      .fromTo([2, 0, 3, 1].map(function(i){ return ups[i]; }), { y: -22, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: E, stagger: .09 }, .5)
      .fromTo(ai, { y: -150, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: E }, .75)
      .fromTo([$('.fv__c', fv)].concat($$('.fv__line', fv)), { opacity: 0 }, { opacity: 1, duration: .8 }, 1.3);
    /* the plates lean a little toward the pointer */
    if(fine){
      var ax = g.quickTo(ai, 'x', { duration: 1, ease: 'power3' }), bx = g.quickTo($('.fv__base', fv), 'x', { duration: 1.2, ease: 'power3' });
      $('.hero').addEventListener('pointermove', function(e){ var k = e.clientX / innerWidth - .5; ax(k * 22); bx(k * -10); });
    }
    var NEW = [['The newest AI', -1], ['Agent teams', 2], ['Edit by asking', 3], ['Reports on repeat', 1], ['A CRM that talks', 0]];
    setTimeout(function(){ loop(fv, function(){
      var tl = g.timeline({ repeat: -1 });
      NEW.concat([NEW[0]]).slice(1).forEach(function(n, i){
        var t = i * 2.6 + .6;
        tl.to(T, { opacity: 0, y: -8, duration: .22, ease: 'power2.in' }, t)
          .add(function(){ T.textContent = n[0]; }, t + .23).set(T, { y: 10 }, t + .23)
          .to(T, { opacity: 1, y: 0, duration: .5, ease: E }, t + .25)
          .fromTo(sp, { rotation: 0, svgOrigin: '210 82' }, { rotation: 90, duration: .9, ease: 'power3.inOut' }, t);
        if(n[1] < 0) return;
        tl.to(ai, { y: 9, duration: .35, ease: 'power2.in' }, t + .15).to(ai, { y: 0, duration: 1.1, ease: 'elastic.out(1,.6)' }, t + .5)
          .to(side, { stroke: '#FFFFFF', strokeWidth: 3.5, duration: .25, yoyo: true, repeat: 1, repeatDelay: .35 }, t + .4)
          .to(lit[n[1]], { strokeOpacity: 1, duration: .3 }, t + .6).to(keys[n[1]], { x: -9, y: -9, duration: .55, ease: 'power3.out' }, t + .6).to(ups[n[1]], { y: -7.6, duration: .55, ease: 'power3.out' }, t + .6)
          .to(lit[n[1]], { strokeOpacity: 0, duration: .5 }, t + 2.3).to([keys[n[1]], ups[n[1]]], { x: 0, y: 0, duration: .6, ease: 'power3.inOut' }, t + 2.3);
      });
      return tl;
    }); }, 2400);
  }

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
        .fromTo(ok, { backgroundColor: 'rgba(244,243,239,.14)', color: '#F4F3EF' }, { backgroundColor: '#3ED37A', color: '#08150D', duration: .35 }, 5.1)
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
      tl.fromTo($('.s1', s), { autoAlpha: 0, y: 60, rotationX: 18, transformPerspective: 1200 }, { autoAlpha: 1, y: 0, rotationX: 0, duration: 1, ease: E }, .5)
        .fromTo($$('.bars i', s), { scaleY: 0 }, { scaleY: 1, duration: .8, ease: E, stagger: .08 }, 1)
        .fromTo(ln, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 1.5)
        .fromTo($('.s2', s), { x: 0, y: 0, rotation: 0, autoAlpha: 0 }, { x: '4%', y: '-6%', rotation: 3, autoAlpha: 1, duration: .8, ease: E }, 2.7)
        .fromTo($('.s3', s), { x: 0, y: 0, rotation: 0, autoAlpha: 0 }, { x: '8%', y: '-12%', rotation: 6, autoAlpha: 1, duration: .8, ease: E }, 2.82)
        .fromTo($('.rdy', s), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .8, ease: E }, 3.5);
      return draw(tl, $('.rdy u', s), 3.9, .5);
    },
    function(s){ /* talking to the CRM */
      var tl = g.timeline({ paused: true });
      tl.fromTo($('.bub', s), { autoAlpha: 0, y: 24, scale: .9, transformOrigin: '100% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: 'back.out(1.5)' }, .1)
        .fromTo($('.rec', s), { autoAlpha: 0, y: 44, rotationX: 14, transformPerspective: 1200 }, { autoAlpha: 1, y: 0, rotationX: 0, duration: 1, ease: E }, 1);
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
    if(fine) sec.addEventListener('pointerenter', function(){ if(tour) tour.timeScale(.35); }), sec.addEventListener('pointerleave', function(){ if(tour) tour.timeScale(1); });
  })();

  /* ── two ways: switch on what exists, or build the piece that fits ── */
  $$('.wst').forEach(function(st){
    var inn = $('.wst__in', st), card = st.closest('.way');
    if(st.getAttribute('data-w') === 'ready'){
      var m = $$('.mod', st);
      loop(st, function(){
        var tl = g.timeline({ repeat: -1, repeatDelay: .4 });
        tl.set(m, { '--on': 0 }, 0);
        m.forEach(function(x, i){
          var t = .7 + i * 1.05;
          tl.to(x, { '--on': 1, duration: .45, ease: 'power3.out' }, t).to(x, { y: -14, z: 40, duration: .5, ease: 'power3.out' }, t).to(x, { y: 0, z: 0, duration: .9, ease: 'power3.inOut' }, t + .6);
          draw(tl, $('.gt', x), t, .8);
        });
        tl.to(m, { y: -8, duration: .5, ease: 'power2.out', stagger: .06, yoyo: true, repeat: 1 }, 4.1).to(m, { '--on': 0, duration: .5, stagger: .05 }, 6.2);
        return tl;
      });
    }else{
      var ts = $$('.gt.t', st), core = $('.core', st), b = $$('.bm', st), sv = $('.beams', st), from = [[-60, -50], [-80, 40], [60, -50], [80, 40]];
      loop(st, function(){
        var tl = g.timeline({ repeat: -1, repeatDelay: .2 });
        tl.fromTo(ts, { x: function(i){ return from[i][0]; }, y: function(i){ return from[i][1]; }, rotation: function(i){ return i % 2 ? -22 : 18; }, autoAlpha: 0 }, { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: 1, ease: E, stagger: .09 }, .1)
          .fromTo(core, { scale: .2, autoAlpha: 0, rotation: -90 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 1.1, ease: 'back.out(1.6)' }, .8)
          .fromTo(b, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut', stagger: .07 }, 1.2);
        for(var r = 0; r < 2; r++) b.forEach(function(p, i){ var t = 2.2 + r * 2 + i * .22; pulse(sv, p, tl, t, .8); draw(tl, ts[i], t - .25, .7); });
        [3.2, 5.2].forEach(function(t){ tl.to(core, { scale: 1.1, duration: .3, yoyo: true, repeat: 1, ease: 'power2.out' }, t); draw(tl, core, t, .8); });
        tl.to(ts, { autoAlpha: 0, scale: .8, duration: .5, stagger: .04 }, 7).to([core].concat(b), { autoAlpha: 0, duration: .5 }, 7.1).set(ts, { scale: 1 }, 7.7).set(b, { autoAlpha: 1, strokeDashoffset: 1 }, 7.7);
        return tl;
      });
    }
    if(!fine) return;
    /* the scene turns toward the pointer and the card's edge lights up under it */
    var rx = g.quickTo(inn, 'rotationX', { duration: .9, ease: 'power3' }), ry = g.quickTo(inn, 'rotationY', { duration: .9, ease: 'power3' });
    card.addEventListener('pointermove', function(e){ var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; ry((x - .5) * 16); rx((y - .5) * -10); card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%'); });
    card.addEventListener('pointerleave', function(){ rx(0); ry(0); });
  });

  /* ── the flow under each service video: work passes from step to step ── */
  $$('.fl').forEach(function(f){
    var li = $$('li', f), svc = f.closest('.svc'), tl = null;
    function run(){
      if(!tl){
        tl = g.timeline({ repeat: -1, repeatDelay: 1.4 });
        tl.set(li, { '--on': 0, '--go': 0 }, 0);
        li.forEach(function(x, i){
          var t = .5 + i * .95;
          tl.to(x, { '--on': 1, duration: .4, ease: 'power2.out' }, t).fromTo($('.gt', x), { y: 0, scale: 1 }, { y: -6, scale: 1.08, duration: .35, yoyo: true, repeat: 1, ease: 'power2.out' }, t);
          draw(tl, x, t, .7); if(i < li.length - 1) tl.to(x, { '--go': 1, duration: .6, ease: 'power2.inOut' }, t + .4);
        });
      }
      tl.play();
    }
    function sync(){ svc.classList.contains('on') ? run() : tl && tl.pause(); }
    new MutationObserver(sync).observe(svc, { attributes: true, attributeFilter: ['class'] }); sync();
    seen(f, sync, function(){ if(tl) tl.pause(); }, .1);
  });

  /* ── three steps ── */
  $$('.pst').forEach(function(p){
    var k = p.getAttribute('data-p');
    loop(p, function(){
      var tl = g.timeline({ repeat: -1, repeatDelay: 1.2 });
      if(k === '0'){
        tl.fromTo($$('.ring', p), { scale: .55, opacity: .9 }, { scale: 1.5, opacity: 0, duration: 2.6, ease: 'power2.out', stagger: .7 }, 0)
          .fromTo($('.gt', p), { rotation: 0 }, { keyframes: { rotation: [0, -9, 8, -5, 3, 0] }, duration: .9, ease: 'none' }, .3)
          .fromTo($$('.pill', p), { y: 0 }, { y: -9, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: 1, stagger: .25 }, .2); draw(tl, $('.gt', p), .3, 1);
      }else if(k === '1'){
        $$('.rec p', p).forEach(function(r, i){ var t = .3 + i * .6; tl.fromTo(r, { '--on': 0, x: -10 }, { '--on': 1, x: 0, duration: .6, ease: E }, t); draw(tl, r, t, .5); });
      }else{
        tl.fromTo($('.gt', p), { x: -26, y: 30, scale: .86 }, { x: 0, y: 0, scale: 1, duration: 1.3, ease: E }, 0).fromTo($('.trail', p), { scaleX: 0, opacity: 1 }, { scaleX: 1, opacity: 0, duration: 1.5, ease: E }, 0)
          .fromTo($('.pill', p), { '--on': 0 }, { '--on': 1, duration: .5, ease: 'power3.out' }, 1.1).to($('.gt', p), { y: -8, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.4); draw(tl, $('.gt', p), .1, 1);
      }
      return tl;
    });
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
      it.forEach(function(x, i){ var at = .5 + i * .85; tl.to(x, { autoAlpha: 1, y: 0, duration: 1, ease: E }, at).fromTo($('.gt', x), { scale: .4, rotation: -30 }, { scale: 1, rotation: 0, duration: 1, ease: 'back.out(1.8)' }, at); draw(tl, $('.gt', x), at + .15, 1); });
      var ap = $$('.tl__a a', t); if(ap.length) tl.fromTo(ap, { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(1.8)', stagger: .1 }, 3);
    }, null, .3);
  })();

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function(){ $$('main > section').forEach(arrive); hero(); });
})();
