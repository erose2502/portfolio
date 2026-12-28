/* Web designs section (GSAP). With data-inline on the section (the homepage) it
   is a normal part of the page: the wall opens the first time it scrolls into
   view and only drifts while it is on screen. Without it, the section rises over
   the services as an overlay. The wall is three rows that
   drift in opposite directions, looped so they never show an end; each design has two tiles (its desktop and its phone screenshot).
   Picking a design (hover, tap, arrows, scroll) lights its tiles and glides them
   to the middle of the frame. index.html's wheel/key handlers call window.__work. */
(function(){
  var sec = document.getElementById('work');
  if(!sec || !window.gsap) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phoneMQ = matchMedia('(max-width:860px)');
  var stage = document.getElementById('wkStage');
  var track = document.getElementById('track');
  var nameEl = document.getElementById('wkName'), typeEl = document.getElementById('wkType'), nowEl = document.getElementById('wkNow');
  var logoEl = document.getElementById('wkLogo'), nameRow = nameEl.parentNode, caseEl = document.getElementById('wkCase');
  var ROWS = 3, VISIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var D = function(t){ return reduce ? .01 : t; };
  /* the opening push on each row, px/s at a 180px row; at the tick's decay a push of v travels v / 6.32 px */
  var PUSH = 1700;

  /* the designs, read from the cards written in the page */
  var works = gsap.utils.toArray(stage.querySelectorAll('.wk__c')).map(function(c){
    var img = c.querySelector('img'), src = c.querySelector('source');
    return { groups: (c.getAttribute('data-group') || '').split(' '), name: c.getAttribute('data-name'), type: c.getAttribute('data-type'), href: c.getAttribute('href'), label: c.getAttribute('aria-label'),
      story: ['p', 's', 'r'].map(function(k){ return c.getAttribute('data-' + k); }),
      logo: c.getAttribute('data-logo'), mono: c.getAttribute('data-mono'),
      d: img.getAttribute('src'), m: src ? src.getAttribute('srcset') : img.getAttribute('src') };
  });
  var n = works.length;
  if(!n) return;
  var at = 0, open = false, busy = null, keepLeft = 0, hovering = false, running = false, frameW = 0;

  /* the order tiles are dealt into the rows: desktop and phone shots alternate,
     and a design's two tiles always land in different rows */
  var dSeq = n === 7 ? [0, 2, 1, 5, 4, 6, 3] : works.map(function(_, i){ return i; });
  var mSeq = n === 7 ? [4, 6, 3, 0, 2, 1, 5] : works.map(function(_, i){ return (i + Math.ceil(n / 2)) % n; });
  var seq = [];
  for(var i = 0; i < n; i++){
    seq.push({ w: dSeq[i], kind: 'd', ar: 1.6 });
    /* phone shots are phone shaped: the screenshot's own proportions (780 x 1688), not a square crop */
    seq.push({ w: mSeq[i], kind: 'm', ar: .47 });
  }

  var frame = document.createElement('div');
  frame.className = 'wk__frame';
  stage.textContent = '';
  stage.appendChild(frame);
  var rows = [];
  for(var r = 0; r < ROWS; r++){
    var rowEl = document.createElement('div');
    rowEl.className = 'wk__row';
    frame.appendChild(rowEl);
    rows.push({ el: rowEl, tiles: [], x: 0, v: 0, dir: r % 2 ? 1 : -1, base: [16, 22, 13][r % 3], hold: false, copies: 0, set: 1, rh: 180, setX: gsap.quickSetter(rowEl, 'x', 'px') });
  }
  seq.forEach(function(t, k){ rows[k % ROWS].tiles.push(t); });
  /* each row repeats its tiles; layout() adds repeats until they cover the screen */
  function addCopy(row){
    var c = row.copies++;
    row.tiles.forEach(function(t){
        var w = works[t.w], node = document.createElement(w.href ? 'a' : 'div');
        node.className = 'wk__t' + (t.kind === 'm' ? ' wk__t--m' : '') + (t.w === at ? ' is-on' : '');
        node.setAttribute('data-w', t.w);
        if(w.href){ node.href = w.href; node.target = '_blank'; node.rel = 'noopener'; }
        if(c === 0){ node.setAttribute('aria-label', w.label || w.name); if(!w.href){ node.setAttribute('role', 'group'); node.tabIndex = 0; } }
        else { node.setAttribute('aria-hidden', 'true'); node.tabIndex = -1; }
        var img = document.createElement('img');
        img.src = t.kind === 'd' ? w.d : w.m; img.alt = ''; img.decoding = 'async'; img.draggable = false;
        node.appendChild(img);
        if(w.href && t.kind === 'd'){ var v = document.createElement('span'); v.className = 'wk__visit'; v.innerHTML = 'Visit site ' + VISIT; node.appendChild(v); }
        row.el.appendChild(node);
      });
  }

  rows.forEach(addCopy); /* the first set now, so the screenshots are loaded before the wall opens */

  function draw(row){ row.setX(gsap.utils.wrap(-row.set, 0, row.x)); }

  /* frame and tile sizes from the stage, which runs edge to edge */
  function layout(){
    var W = stage.clientWidth, H = stage.clientHeight, gap = phoneMQ.matches ? 5 : 6, fw = W, fh = H;
    frame.style.width = fw + 'px'; frame.style.height = fh + 'px';
    frameW = fw;
    var rh = (fh - gap * (ROWS - 1)) / ROWS;
    rows.forEach(function(row){
      var x = 0;
      row.tiles.forEach(function(t){ t.wpx = Math.round(t.ar * rh); t.left = x; x += t.wpx + gap; });
      row.set = x; row.rh = rh;
      /* one spare set covers the loop point */
      var need = x > 0 && rh > 0 ? Math.min(12, Math.ceil(fw / x) + 1) : 1;
      while(row.copies < need) addCopy(row);
      for(var k = 0; k < row.el.children.length; k++) row.el.children[k].style.width = row.tiles[k % row.tiles.length].wpx + 'px';
      draw(row);
    });
  }

  /* the rows drift; a push (scroll, arrows, the opening) adds speed that dies away */
  function tick(time, dt){
    var s = Math.min(dt, 50) / 1000;
    rows.forEach(function(row){
      if(row.hold) return;
      var drift = reduce ? 0 : row.dir * row.base * (row.rh / 180) * (hovering ? .15 : 1);
      row.v *= Math.pow(.9, s * 60);
      if(Math.abs(row.v) < .5) row.v = 0;
      if(!drift && !row.v) return;
      row.x += (drift + row.v) * s;
      draw(row);
    });
  }
  function run(on){
    if(on === running) return;
    running = on;
    if(on) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
  }

  /* glide a row so one of its tiles sits in the middle of the frame, the short way round */
  function center(row, t){
    var delta = gsap.utils.wrap(-row.set / 2, row.set / 2, frameW / 2 - (t.left + t.wpx / 2) - row.x);
    row.hold = true; row.v = 0;
    gsap.to(row, { x: row.x + delta, duration: D(.95), ease: 'expo.out', overwrite: true, onUpdate: function(){ draw(row); }, onComplete: function(){ row.hold = false; } });
  }

  /* the caption: the brand's logo (or monogram) beside its name, when it has one */
  function paint(w){
    nameEl.textContent = w.name; typeEl.textContent = '{ ' + w.type + ' }';
    /* a shipped product tells its problem, solution and result; a concept only says what it is */
    if(caseEl){ var has = !!w.story[0]; caseEl.hidden = !has; typeEl.hidden = has; if(has) caseEl.querySelectorAll('dd').forEach(function(d, i){ d.textContent = w.story[i]; }); }
    if(!logoEl) return;
    logoEl.hidden = !(w.logo || w.mono);
    logoEl.style.backgroundImage = w.logo ? 'url("' + w.logo + '")' : '';
    logoEl.textContent = w.logo ? '' : (w.mono || '');
    logoEl.classList.toggle('is-mono', !w.logo && !!w.mono);
  }
  var shown = -1;
  function caption(instant){
    var w = works[at];
    nowEl.textContent = String(Math.max(0, pool.indexOf(at)) + 1).padStart(2, '0');
    if(shown === at) return;
    shown = at;
    if(instant || reduce){ paint(w); return; }
    gsap.timeline()
      .to([nameRow, typeEl, caseEl].filter(Boolean), { autoAlpha: 0, y: -10, duration: .22, ease: 'power2.in', stagger: .03, overwrite: 'auto' })
      .add(function(){ paint(works[at]); })
      .fromTo([nameRow, typeEl, caseEl].filter(Boolean), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'expo.out', stagger: .06 });
  }

  /* pick a design: its tiles light up; `dim` fades the others, `glide` brings its
     tiles to the middle and pushes the other rows the way of travel */
  function select(i, o){
    o = o || {};
    at = (i % n + n) % n;
    var tiles = frame.querySelectorAll('.wk__t');
    for(var k = 0; k < tiles.length; k++) tiles[k].classList.toggle('is-on', +tiles[k].getAttribute('data-w') === at);
    if(o.dim !== undefined) frame.classList.toggle('has-on', o.dim);
    caption(o.instant);
    if(o.glide) rows.forEach(function(row){
      var t = row.tiles.filter(function(x){ return x.w === at; })[0];
      if(t) center(row, t);
      else if(!reduce) row.v += -(o.dir || 1) * 520 * (row.rh / 180);
    });
  }

  /* the All, AI products, Apps and Web design buttons: the arrows and the count
     keep to the picked group and the rest of the wall steps back */
  var pool = works.map(function(_, i){ return i; }), allEl = document.getElementById('wkAll');
  function setGroup(g){
    pool = []; works.forEach(function(w, i){ if(g === 'all' || w.groups.indexOf(g) > -1) pool.push(i); });
    document.querySelectorAll('.wk__g button').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-g') === g ? 'true' : 'false'); });
    frame.classList.toggle('has-g', g !== 'all');
    [].forEach.call(frame.querySelectorAll('.wk__t'), function(t){ t.classList.toggle('in-g', pool.indexOf(+t.getAttribute('data-w')) > -1); });
    if(allEl) allEl.textContent = String(pool.length).padStart(2, '0');
    if(pool.indexOf(at) < 0 || g !== 'all') select(pool[0], { dim: false, glide: true }); else caption(true);
  }
  document.querySelectorAll('.wk__g button').forEach(function(b){ b.addEventListener('click', function(){ setGroup(b.getAttribute('data-g')); }); });

  function step(d){
    var k = pool.indexOf(at), m = pool.length;
    select(k < 0 ? pool[0] : pool[(k + d + m) % m], { dim: true, glide: true, dir: d });
  }

  /* the services sink back by moving the slide on screen: a transform on the
     scroll-snapped carousel itself makes Chrome reset it to the first slide */
  function curSlide(){ return document.querySelector('.svc.on') || track; }
  function activeVideo(){ var s = document.querySelector('.svc.on'); return s && s.querySelector('video'); }

  function openWork(instant){
    if(open) return;
    open = true; if(busy) busy.kill();
    keepLeft = track.scrollLeft; /* the carousel must come back on the same service */
    document.body.classList.add('in-work');
    sec.setAttribute('aria-hidden', 'false'); track.setAttribute('aria-hidden', 'true');
    var v = activeVideo(); if(v) v.pause();
    var tl = busy = gsap.timeline({ onComplete: function(){ busy = null; } });
    tl.set(sec, { autoAlpha: 1 });
    layout(); lastW = stage.clientWidth; lastH = stage.clientHeight;
    /* start with the picked design's tiles where the opening push will land them: mid-frame */
    rows.forEach(function(row){
      gsap.killTweensOf(row); row.hold = false; row.v = 0;
      var t = row.tiles.filter(function(x){ return x.w === at; })[0];
      if(t) row.x = frameW / 2 - (t.left + t.wpx / 2) - (instant || reduce ? 0 : row.dir * PUSH * (row.rh / 180) / 6.32);
      draw(row);
    });
    select(at, { dim: false, instant: true });
    run(true);
    if(instant){ tl.set(sec, { yPercent: 0, borderRadius: 0 }); gsap.set([frame].concat(rows.map(function(x){ return x.el; })), { autoAlpha: 1, scale: 1 }); tl.progress(1); return; }
    /* the services sink back as the section rises over them */
    tl.fromTo(sec, { yPercent: 100, borderRadius: phoneMQ.matches ? 28 : 36 }, { yPercent: 0, duration: D(1.15), ease: 'expo.inOut' }, 0)
      .to(sec, { borderRadius: 0, duration: D(.5), ease: 'power2.out' }, D(.85))
      .to(curSlide(), { yPercent: -14, scale: .92, autoAlpha: .3, duration: D(1.15), ease: 'expo.inOut' }, 0);
    /* the wall opens out from a small card to the screen edges while its rows rush in from both sides and settle */
    tl.fromTo(frame, { scale: .6, autoAlpha: 0, borderRadius: 28 }, { scale: 1, autoAlpha: 1, borderRadius: 0, duration: D(1.3), ease: 'expo.out' }, D(.45));
    rows.forEach(function(row, k){
      tl.fromTo(row.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: D(.7), ease: 'power2.out' }, D(.5 + k * .09));
      if(!reduce) tl.add(function(){ row.v = row.dir * PUSH * (row.rh / 180); }, D(.5 + k * .09));
    });
    var top = sec.querySelector('.wk__top'), bar = sec.querySelector('.wk__bar');
    tl.fromTo([top, nameRow, typeEl, bar], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: D(.9), ease: 'expo.out', stagger: .07 }, D(.8));
    tl.add(function(){ if(document.activeElement && document.activeElement.closest('.dock')){ var b = document.getElementById('wkNext'); if(b) b.focus({ preventScroll: true }); } });
    try{ history.replaceState(null, '', '?s=work'); }catch(e){}
  }

  function closeWork(){
    if(!open) return;
    open = false; if(busy) busy.kill();
    if(track.scrollLeft !== keepLeft) track.scrollTo({ left: keepLeft, behavior: 'auto' });
    document.body.classList.remove('in-work');
    sec.setAttribute('aria-hidden', 'true'); track.removeAttribute('aria-hidden');
    var slide = curSlide();
    var tl = busy = gsap.timeline({ onComplete: function(){ busy = null; run(false); frame.classList.remove('has-on'); gsap.set(sec, { autoAlpha: 0 }); gsap.set(slide, { clearProps: 'transform,opacity,visibility' }); } });
    tl.to(sec, { yPercent: 100, borderRadius: phoneMQ.matches ? 28 : 36, duration: D(1), ease: 'expo.inOut' }, 0)
      .to(slide, { yPercent: 0, scale: 1, autoAlpha: 1, duration: D(1), ease: 'expo.inOut' }, 0);
    var v = activeVideo(); if(v && !reduce){ var p = v.play(); if(p && p.catch) p.catch(function(){}); }
    var nx = document.getElementById('next'); if(nx) nx.focus({ preventScroll: true });
    try{ var s = document.querySelector('.svc.on'); history.replaceState(null, '', '?s=' + (s ? s.getAttribute('data-svc') : '')); }catch(e){}
  }

  /* pointer: hovering a tile picks its design and slows the wall so it can be clicked */
  frame.addEventListener('pointerover', function(e){
    if(e.pointerType !== 'mouse') return;
    var t = e.target.closest('.wk__t'); if(!t) return;
    hovering = true;
    var w = +t.getAttribute('data-w');
    if(w !== at || !frame.classList.contains('has-on')) select(w, { dim: true });
  });
  frame.addEventListener('pointerleave', function(e){ if(e.pointerType !== 'mouse') return; hovering = false; frame.classList.remove('has-on'); });
  /* tap or click: a design that is not picked yet is picked and brought to the
     middle; the picked one opens its live site */
  frame.addEventListener('click', function(e){
    var t = e.target.closest('.wk__t'); if(!t) return;
    var w = +t.getAttribute('data-w');
    if(w !== at){ e.preventDefault(); select(w, { dim: true, glide: true }); }
  });
  frame.addEventListener('focusin', function(e){
    var t = e.target.closest('.wk__t'); if(!t) return;
    var w = +t.getAttribute('data-w');
    if(w !== at) select(w, { dim: true, glide: true });
  });
  document.getElementById('wkPrev').addEventListener('click', function(){ step(-1); });
  document.getElementById('wkNext').addEventListener('click', function(){ step(1); });
  var back = document.getElementById('wkBack'); if(back) back.addEventListener('click', closeWork);

  /* touch: on the last service, swipe up to come down here; inside, swipe to
     step through the designs, and swipe down on the first one to go back */
  var t0 = null, inline = sec.hasAttribute('data-inline');
  addEventListener('touchstart', function(e){ if(inline && !sec.contains(e.target)){ t0 = null; return; } var t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY }; }, { passive: true });
  addEventListener('touchend', function(e){
    if(!t0) return;
    var t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null;
    var vert = Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.3, hor = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3;
    if(document.body.classList.contains('watching')) return;
    if(inline){ if(hor) step(dx < 0 ? 1 : -1); return; }
    if(!open){
      var s = document.querySelector('.svc.on'), all = document.querySelectorAll('.track > .svc');
      if(vert && dy < 0 && s === all[all.length - 1]) openWork();
      return;
    }
    if(hor) step(dx < 0 ? 1 : -1);
    else if(vert){ if(dy > 0 && (at === 0 || !phoneMQ.matches)) closeWork(); else if(phoneMQ.matches) step(dy < 0 ? 1 : -1); }
  }, { passive: true });

  /* Chrome resets the snapped carousel to 0 while it sits scaled under the section; hold it in place */
  track.addEventListener('scroll', function(){ if(!inline && open && track.scrollLeft !== keepLeft) track.scrollLeft = keepLeft; }, { passive: true });
  /* the stage changes size on a window resize and when the fonts land: fit the
     wall again and keep the picked design's tiles mid-frame */
  var lastW = 0, lastH = 0;
  function relayout(){
    if(!open || (stage.clientWidth === lastW && stage.clientHeight === lastH)) return;
    lastW = stage.clientWidth; lastH = stage.clientHeight;
    layout();
    rows.forEach(function(row){
      gsap.killTweensOf(row); row.hold = false;
      var t = row.tiles.filter(function(x){ return x.w === at; })[0];
      if(t){ row.x = frameW / 2 - (t.left + t.wpx / 2); draw(row); }
    });
  }
  if('ResizeObserver' in window) new ResizeObserver(relayout).observe(stage);
  else addEventListener('resize', relayout);
  phoneMQ.addEventListener && phoneMQ.addEventListener('change', relayout);

  if(inline){
    var seen = false, near = false;
    open = true;
    layout(); lastW = stage.clientWidth; lastH = stage.clientHeight;
    select(0, { instant: true });
    rows.forEach(function(row){ var t = row.tiles.filter(function(x){ return x.w === at; })[0]; if(t){ row.x = frameW / 2 - (t.left + t.wpx / 2); draw(row); } });
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ run(es[es.length - 1].isIntersecting); }).observe(sec);
      new IntersectionObserver(function(es){
        near = es[es.length - 1].isIntersecting;
        if(!near || seen) return;
        seen = true;
        if(reduce) return;
        rows.forEach(function(row){ row.v = row.dir * PUSH * .3 * (row.rh / 180); });
      }, { rootMargin: '-45% 0px -45% 0px' }).observe(sec);
    } else run(true);
    window.__work = { step: step, group: setGroup, inView: function(){ return near; } };
    return;
  }

  gsap.set(sec, { autoAlpha: 0, yPercent: 100 });
  window.__work = { open: openWork, close: closeWork, step: step, isOpen: function(){ return open; }, atStart: function(){ return at === 0; } };

  /* the dock's next arrow was disabled on the last service before this loaded */
  var nx = document.getElementById('next'), cards = document.querySelectorAll('.track > .svc');
  if(nx && cards[cards.length - 1].classList.contains('on')){ nx.disabled = false; nx.setAttribute('aria-label', 'See my web designs'); }

  if(window.__startWork){
    var last = cards[cards.length - 1];
    requestAnimationFrame(function(){ track.scrollTo({ left: last.offsetLeft, behavior: 'auto' }); openWork(true); });
  }
})();
