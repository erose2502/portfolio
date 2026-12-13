/* Flow layer (GSAP). Extra motion that sits on top of the page's own
   scripts and never changes their copy or layout:
     intro   : homepage, once per visit. The services light up as nodes on one
               line, a signal runs through them, then they fly down into the
               dock dots and the page opens.
     signal  : homepage. Changing service sends a bead of light along the dock
               from the old dot to the new one.
     light   : homepage, mouse only. A soft light in the service's colour
               follows the pointer over the promo.
     cursor  : mouse only, every page. A dot and a lagging ring that grows on
               anything clickable and points the way on the web designs.
     rail    : service pages. A line of nodes on the right, one per section,
               that fills as you scroll; tap a node to jump. Phones get a thin
               progress bar at the top instead.
   Under reduced motion, or without GSAP, none of this runs and the page is
   exactly as before. */
(function(){
  var root = document.documentElement;
  var g = window.gsap;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pre = root.classList.contains('fl-pre');
  var done = function(){};
  /* assets/motion.js waits on this, so the first service entrance plays as the intro opens */
  if(pre) window.__introDone = new Promise(function(r){ done = r; setTimeout(r, 4000); });
  function unpre(){ root.classList.remove('fl-pre'); done(); }
  if(!g || reduce){ unpre(); return; }

  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var phoneMQ = matchMedia('(max-width:860px)');
  var track = document.getElementById('track');
  var slides = track ? [].slice.call(track.querySelectorAll(':scope > .svc')) : [];
  var home = slides.length > 0;
  var dotsEl = document.getElementById('dots');

  var css = document.createElement('style');
  css.textContent = [
    /* intro */
    '.fl-in{position:fixed;inset:0;z-index:400;background:#08090C;pointer-events:auto;overflow:hidden}',
    '.fl-in svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.fl-in path{fill:none;stroke:rgba(244,243,239,.28);stroke-width:1.5;stroke-linecap:round}',
    '.fl-in .fl-n,.fl-in .fl-p,.fl-in .fl-m{position:absolute;left:0;top:0;will-change:transform}',
    '.fl-n{width:16px;height:16px;border-radius:50%;background:var(--c);box-shadow:0 0 0 5px color-mix(in srgb,var(--c) 22%,transparent),0 0 28px var(--c)}',
    '.fl-p{width:9px;height:9px;border-radius:50%;background:#fff;box-shadow:0 0 14px 4px rgba(255,255,255,.7)}',
    '.fl-m{width:64px;height:auto}',
    /* dock signal */
    '.fl-b{position:fixed;left:0;top:0;z-index:55;width:10px;height:10px;border-radius:50%;pointer-events:none;background:var(--c);box-shadow:0 0 16px 3px var(--c)}',
    '.fl-r{position:fixed;left:0;top:0;z-index:55;width:12px;height:12px;border-radius:50%;pointer-events:none;border:1.5px solid var(--c)}',
    /* pointer light on the promos */
    '.fl-spot{position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;transition:opacity .6s;mix-blend-mode:screen;',
    'background:radial-gradient(520px circle at var(--fx,50%) var(--fy,50%),color-mix(in srgb,var(--tint,#fff) 34%,transparent),transparent 62%)}',
    '.fl-lit .svc.on .fl-spot{opacity:.75}',
    'body.watching .fl-spot{opacity:0!important}',
    /* cursor */
    'html.fl-cur,html.fl-cur *{cursor:none!important}',
    'html.fl-cur input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=button]),html.fl-cur textarea,html.fl-cur [contenteditable]{cursor:text!important}',
    'html.fl-cur select,html.fl-cur iframe{cursor:auto!important}',
    '.fl-c{position:fixed;left:0;top:0;z-index:500;pointer-events:none;opacity:0;transition:opacity .25s}',
    '.fl-c.is-on{opacity:1}',
    '.fl-c__d{position:absolute;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff;mix-blend-mode:difference}',
    '.fl-c__r{position:absolute;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;border:1.5px solid var(--fl-tint,#8C9CFF);display:grid;place-items:center;',
    'background:color-mix(in srgb,var(--fl-tint,#8C9CFF) 0%,transparent);transition:background .3s,border-color .4s}',
    '.fl-c__r svg{width:15px;height:15px;color:#fff;opacity:0;transform:scale(.4);transition:opacity .25s,transform .35s cubic-bezier(.16,1,.3,1)}',
    '.fl-c.is-link .fl-c__r{background:color-mix(in srgb,var(--fl-tint,#8C9CFF) 16%,transparent)}',
    '.fl-c.is-view .fl-c__r{background:color-mix(in srgb,var(--fl-tint,#8C9CFF) 70%,transparent);border-color:transparent}',
    '.fl-c.is-view .fl-c__r svg{opacity:1;transform:scale(.5)}',
    '.fl-c.is-view .fl-c__d{opacity:0}',
    /* section rail */
    '.fl-rail{position:fixed;right:22px;top:50%;z-index:40;transform:translateY(-50%);display:flex;flex-direction:column;justify-content:space-between;align-items:center;width:14px}',
    '.fl-rail__l,.fl-rail__f{position:absolute;left:50%;top:6px;bottom:6px;width:1.5px;margin-left:-.75px;background:var(--hair-2,rgba(128,128,128,.3))}',
    '.fl-rail__f{background:var(--accent,#1B3BFF);transform-origin:50% 0;transform:scaleY(0)}',
    '.fl-rail__n{position:relative;width:22px;height:22px;margin:-5px 0;padding:0;display:grid;place-items:center;background:none;border:0}',
    '.fl-rail__n i{display:block;width:11px;height:11px;border-radius:50%;border:1.5px solid var(--hair-2,rgba(128,128,128,.5));background:var(--surface,#EDEAE3);opacity:0;transform:scale(0);animation:flPop .6s cubic-bezier(.34,1.8,.64,1) forwards;transition:background .35s,border-color .35s,transform .45s cubic-bezier(.16,1,.3,1),box-shadow .35s}',
    '@keyframes flPop{to{opacity:1;transform:scale(1)}}',
    '.fl-rail__n.past i{border-color:var(--accent,#1B3BFF);background:var(--accent,#1B3BFF)}',
    '.fl-rail__n.on i{border-color:var(--accent,#1B3BFF);background:var(--accent,#1B3BFF);transform:scale(1.4);box-shadow:0 0 0 5px color-mix(in srgb,var(--accent,#1B3BFF) 20%,transparent)}',
    '.fl-rail__n span{position:absolute;right:28px;top:50%;transform:translate(6px,-50%);white-space:nowrap;font:600 12px/1 var(--sans,system-ui);color:var(--ink,#101013);background:var(--surface,#EDEAE3);border:1px solid var(--hair,rgba(0,0,0,.12));padding:7px 10px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .2s,transform .3s cubic-bezier(.16,1,.3,1)}',
    '.fl-rail__n:hover span,.fl-rail__n:focus-visible span{opacity:1;transform:translate(0,-50%)}',
    '.fl-bar{position:fixed;left:0;top:0;right:0;z-index:120;height:2px;background:var(--accent,#1B3BFF);transform-origin:0 50%;transform:scaleX(0);pointer-events:none}',
    '@media (max-width:860px){.fl-rail{display:none}}',
    '@media (min-width:861px){.fl-bar{display:none}}'
  ].join('');
  document.head.appendChild(css);

  function tintOf(el){ return (el && getComputedStyle(el).getPropertyValue('--tint').trim()) || '#9FB0FF'; }
  function centre(el){ var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* ── intro ── */
  function intro(){
    var W = innerWidth, H = innerHeight, n = slides.length, ph = phoneMQ.matches;
    var box = document.createElement('div');
    box.className = 'fl-in'; box.setAttribute('aria-hidden', 'true');
    var x0 = W * (ph ? .14 : .22), x1 = W * (ph ? .86 : .78), amp = Math.min(H * .07, 60);
    var pts = slides.map(function(s, i){
      var t = n > 1 ? i / (n - 1) : .5;
      return { x: x0 + (x1 - x0) * t, y: H * .5 + Math.sin(t * Math.PI * 2) * amp * (ph ? .7 : 1) };
    });
    /* one smooth curve through every node (Catmull-Rom as cubic Beziers) */
    var d = 'M' + pts[0].x + ',' + pts[0].y;
    for(var i = 0; i < n - 1; i++){
      var a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
      d += 'C' + (b.x + (c.x - a.x) / 6) + ',' + (b.y + (c.y - a.y) / 6) + ' ' + (c.x - (e.x - b.x) / 6) + ',' + (c.y - (e.y - b.y) / 6) + ' ' + c.x + ',' + c.y;
    }
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><path d="' + d + '"/></svg>';
    var path = box.querySelector('path'), len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    var nodes = slides.map(function(s, i){
      var el = document.createElement('i');
      el.className = 'fl-n'; el.style.setProperty('--c', tintOf(s));
      box.appendChild(el);
      g.set(el, { x: pts[i].x, y: pts[i].y, xPercent: -50, yPercent: -50, scale: 0 });
      return el;
    });
    var pulse = document.createElement('i'); pulse.className = 'fl-p'; box.appendChild(pulse);
    var mark = document.createElement('img'); mark.className = 'fl-m'; mark.src = '/images/er-mark.png'; mark.alt = ''; box.appendChild(mark);
    g.set(pulse, { xPercent: -50, yPercent: -50, x: pts[0].x, y: pts[0].y, autoAlpha: 0 });
    g.set(mark, { xPercent: -50, yPercent: -50, x: W / 2, y: H * .5 - amp - (ph ? 70 : 96), autoAlpha: 0, scale: .9 });
    document.body.appendChild(box);
    root.classList.remove('fl-pre');

    /* where along the line each node sits, so the signal lights it as it passes */
    var at = pts.map(function(p){
      var best = 0, bd = 1e9;
      for(var k = 0; k <= 120; k++){ var q = path.getPointAtLength(len * k / 120), dd = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if(dd < bd){ bd = dd; best = k / 120; } }
      return best;
    });

    var DRAW = .4, RUN = .7, sig = { p: 0 };
    var tl = g.timeline({ onComplete: function(){ box.remove(); cleanup(); } });
    tl.to(mark, { autoAlpha: 1, scale: 1, duration: .5, ease: 'expo.out' }, 0)
      .to(nodes, { scale: 1, duration: .35, ease: 'back.out(2.4)', stagger: .04 }, .05)
      .to(path, { strokeDashoffset: 0, duration: RUN, ease: 'power2.inOut' }, DRAW)
      .set(pulse, { autoAlpha: 1 }, DRAW)
      .to(sig, { p: 1, duration: RUN, ease: 'power2.inOut', onUpdate: function(){
        var q = path.getPointAtLength(len * sig.p); g.set(pulse, { x: q.x, y: q.y });
      } }, DRAW);
    /* power2.inOut is symmetric, so solve its inverse to find when the signal reaches each node */
    var inv = function(y){ return y < .5 ? Math.sqrt(y / 2) : 1 - Math.sqrt((1 - y) / 2); };
    nodes.forEach(function(el, i){
      tl.fromTo(el, { scale: 1 }, { scale: 1.6, duration: .12, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, Math.max(.45, DRAW + inv(at[i]) * RUN - .06));
    });
    var OUT = DRAW + RUN + .05;
    tl.to(pulse, { autoAlpha: 0, scale: 2.5, duration: .3, ease: 'power2.out' }, OUT - .05)
      .to([mark, path], { autoAlpha: 0, duration: .35, ease: 'power2.in' }, OUT)
      .add(function(){ done(); }, OUT + .1)
      .to(box, { backgroundColor: 'rgba(8,9,12,0)', duration: .7, ease: 'power2.inOut' }, OUT + .1);
    /* each node flies down into its dock dot */
    var dots = dotsEl ? [].slice.call(dotsEl.children) : [];
    nodes.forEach(function(el, i){
      var dot = dots[i];
      if(!dot){ tl.to(el, { autoAlpha: 0, duration: .3 }, OUT); return; }
      var c = centre(dot);
      tl.to(el, { x: c.x, y: c.y, scale: .55, duration: .65, ease: 'expo.inOut' }, OUT + i * .035)
        .to(el, { autoAlpha: 0, duration: .25, ease: 'power1.out' }, OUT + .55 + i * .035);
    });
    tl.add(function(){ box.style.pointerEvents = 'none'; }, OUT + .1);

    /* any click, key or scroll fast-forwards it */
    function skip(){ if(tl.progress() < 1) tl.timeScale(4); }
    var opts = { passive: true, capture: true };
    addEventListener('pointerdown', skip, opts); addEventListener('keydown', skip, opts); addEventListener('wheel', skip, opts); addEventListener('touchstart', skip, opts);
    function cleanup(){
      removeEventListener('pointerdown', skip, opts); removeEventListener('keydown', skip, opts); removeEventListener('wheel', skip, opts); removeEventListener('touchstart', skip, opts);
    }
  }

  if(pre){
    try{ sessionStorage.setItem('er-intro', '1'); }catch(e){}
    if(home){
      try{ intro(); }catch(e){ var b = document.querySelector('.fl-in'); if(b) b.remove(); unpre(); }
    } else unpre();
  }

  /* ── homepage: signal along the dock, tint, pointer light ── */
  function setTint(c){ root.style.setProperty('--fl-tint', c); }
  if(home){
    var cur = slides.findIndex(function(s){ return s.classList.contains('on'); });
    if(cur >= 0) setTint(tintOf(slides[cur]));
    if(dotsEl){
      new MutationObserver(function(){
        var now = [].findIndex.call(dotsEl.children, function(d){ return d.getAttribute('aria-current') === 'true'; });
        if(now < 0 || now === cur) return;
        var from = cur; cur = now;
        var c = tintOf(slides[now]); setTint(c);
        if(from < 0 || root.classList.contains('fl-pre') || document.querySelector('.fl-in')) return;
        signal(dotsEl.children[from], dotsEl.children[now], c);
      }).observe(dotsEl, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
    }
    if(fine){
      slides.forEach(function(s){ var i = document.createElement('i'); i.className = 'fl-spot'; i.setAttribute('aria-hidden', 'true'); s.insertBefore(i, s.firstChild); });
      var spot = { x: innerWidth / 2, y: innerHeight / 2 };
      var paint = function(){ track.style.setProperty('--fx', spot.x + 'px'); track.style.setProperty('--fy', spot.y + 'px'); };
      var sx = g.quickTo(spot, 'x', { duration: .9, ease: 'power3.out', onUpdate: paint });
      var sy = g.quickTo(spot, 'y', { duration: .9, ease: 'power3.out', onUpdate: paint });
      addEventListener('pointermove', function(e){
        if(e.pointerType !== 'mouse') return;
        root.classList.add('fl-lit'); sx(e.clientX); sy(e.clientY);
      }, { passive: true });
      document.addEventListener('pointerleave', function(){ root.classList.remove('fl-lit'); });
    }
  }

  function signal(a, b, c){
    if(!a || !b) return;
    var p = centre(a), q = centre(b), dist = Math.abs(q.x - p.x);
    var bead = document.createElement('i'), ring = document.createElement('i');
    bead.className = 'fl-b'; ring.className = 'fl-r';
    bead.style.setProperty('--c', c); ring.style.setProperty('--c', c);
    document.body.appendChild(bead); document.body.appendChild(ring);
    var o = { t: 0 }, lift = Math.min(26, 10 + dist * .4);
    g.set(bead, { xPercent: -50, yPercent: -50, x: p.x, y: p.y, scale: .6 });
    g.set(ring, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    g.timeline({ onComplete: function(){ bead.remove(); ring.remove(); } })
      .to(o, { t: 1, duration: .55, ease: 'power3.inOut', onUpdate: function(){
        /* the dot is still widening, so aim at where it is now */
        var r = centre(b), x = p.x + (r.x - p.x) * o.t, y = p.y + (r.y - p.y) * o.t - Math.sin(o.t * Math.PI) * lift;
        g.set(bead, { x: x, y: y, scale: .6 + Math.sin(o.t * Math.PI) * .5 });
      } })
      .add(function(){ var r = centre(b); g.set(ring, { x: r.x, y: r.y, autoAlpha: 1, scale: .6 }); })
      .to(ring, { scale: 3.2, autoAlpha: 0, duration: .6, ease: 'expo.out' })
      .to(bead, { autoAlpha: 0, scale: .2, duration: .3, ease: 'power2.in' }, '<');
  }

  /* ── cursor ── */
  if(fine){
    var cEl = document.createElement('div');
    cEl.className = 'fl-c'; cEl.setAttribute('aria-hidden', 'true');
    cEl.innerHTML = '<i class="fl-c__r"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></i><i class="fl-c__d"></i>';
    document.body.appendChild(cEl);
    var dEl = cEl.querySelector('.fl-c__d'), rEl = cEl.querySelector('.fl-c__r');
    if(!home) setTint(getComputedStyle(root).getPropertyValue('--accent-plate').trim() || getComputedStyle(root).getPropertyValue('--accent').trim() || '#8C9CFF');
    var dx = g.quickTo(dEl, 'x', { duration: .12, ease: 'power3' }), dy = g.quickTo(dEl, 'y', { duration: .12, ease: 'power3' });
    var rx = g.quickTo(rEl, 'x', { duration: .5, ease: 'power3' }), ry = g.quickTo(rEl, 'y', { duration: .5, ease: 'power3' });
    var state = '', first = true, down = false;
    var LINK = 'a,button,[role="tab"],[role="button"],label,summary,select,input[type="checkbox"],input[type="radio"],input[type="range"],input[type="submit"],.wk__c';
    var TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="button"]),textarea,[contenteditable],iframe';
    function size(){
      var s = state === 'view' ? 2.3 : state === 'link' ? 1.55 : 1;
      g.to(rEl, { scale: down ? s * .82 : s, duration: .45, ease: 'expo.out', overwrite: 'auto' });
    }
    function setState(s){
      if(s === state) return;
      state = s;
      cEl.classList.toggle('is-link', s === 'link');
      cEl.classList.toggle('is-view', s === 'view');
      cEl.classList.toggle('is-on', s !== 'text');
      size();
    }
    addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse') return;
      if(first){ first = false; g.set([dEl, rEl], { x: e.clientX, y: e.clientY }); root.classList.add('fl-cur'); }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      if(state !== 'text') cEl.classList.add('is-on');
    }, { passive: true });
    document.addEventListener('pointerover', function(e){
      var t = e.target;
      if(!t.closest) return;
      if(t.closest(TEXT)) return setState('text');
      var l = t.closest(LINK);
      if(l && l.matches('a.wk__c')) return setState('view');
      setState(l && !l.disabled ? 'link' : '');
    }, { passive: true });
    document.addEventListener('pointerdown', function(){ down = true; size(); }, { passive: true });
    document.addEventListener('pointerup', function(){ down = false; size(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function(){ cEl.classList.remove('is-on'); });
    addEventListener('blur', function(){ cEl.classList.remove('is-on'); });
  }

  /* a heading's text with a space wherever it wraps onto a new line, since
     the pages split headings into line masks and drop their <br>s */
  function lineText(h){
    var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), out = '', last = null, n, r = document.createRange();
    while((n = w.nextNode())){
      r.selectNodeContents(n);
      var b = r.getBoundingClientRect();
      if(b.height){ if(last !== null && b.top > last + b.height * .5) out += ' '; last = b.top; }
      out += n.textContent;
    }
    return out;
  }

  /* ── service pages: section rail ── */
  var ST = window.ScrollTrigger;
  if(!home && ST){
    g.registerPlugin(ST);
    var secs = [].slice.call(document.querySelectorAll('section')).filter(function(s){
      return !s.hidden && s.querySelector('h2') && s.offsetHeight > 120 && !(s.parentElement && s.parentElement.closest('section'));
    });
    if(secs.length >= 3){
      var rail = document.createElement('nav');
      rail.className = 'fl-rail'; rail.setAttribute('aria-label', 'Page sections');
      rail.style.height = Math.min(innerHeight * .46, secs.length * 52) + 'px';
      rail.innerHTML = '<i class="fl-rail__l"></i><i class="fl-rail__f"></i>';
      var fill = rail.querySelector('.fl-rail__f');
      var bar = document.createElement('i'); bar.className = 'fl-bar'; bar.setAttribute('aria-hidden', 'true');
      secs.forEach(function(s, i){
        var label = (s.getAttribute('aria-label') || lineText(s.querySelector('h2'))).replace(/\s+/g, ' ').replace(/×/g, 'x').trim();
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'fl-rail__n'; b.setAttribute('aria-label', label);
        b.appendChild(document.createElement('i'));
        b.lastChild.style.animationDelay = (.6 + i * .06) + 's';
        var sp = document.createElement('span'); sp.textContent = label; b.appendChild(sp);
        b.addEventListener('click', function(){ window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - 72, behavior: 'smooth' }); });
        rail.appendChild(b);
        ST.create({ trigger: s, start: 'top 55%', end: 'bottom 55%',
          onToggle: function(self){ b.classList.toggle('on', self.isActive); },
          onLeave: function(){ b.classList.add('past'); },
          onEnterBack: function(){ b.classList.remove('past'); } });
      });
      document.body.appendChild(rail); document.body.appendChild(bar);
      var fy = g.quickTo(fill, 'scaleY', { duration: .4, ease: 'power3' });
      var bx = g.quickTo(bar, 'scaleX', { duration: .4, ease: 'power3' });
      ST.create({ start: 0, end: 'max', onUpdate: function(self){ fy(self.progress); bx(self.progress); } });
      g.from(rail.querySelector('.fl-rail__l'), { scaleY: 0, transformOrigin: '50% 0', duration: .9, ease: 'expo.out', delay: .4 });
    }
  }
})();
