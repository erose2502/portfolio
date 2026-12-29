/* One gesture, one section. On a computer this file owns the page's vertical
   scroll: a wheel notch, a trackpad swipe or a key moves the page exactly one
   section and stops there. The browser's own snapping is switched off while it
   runs, because the two pulled the page in different directions.
   A section taller than the screen scrolls normally until its edge. Phones and
   tablets keep their own scrolling. window.__pager.to(target) glides anywhere. */
(function(){
  var fine = matchMedia('(min-width:1021px) and (min-height:640px) and (hover:hover) and (pointer:fine)');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement, g = window.gsap;
  var secs = [].slice.call(document.querySelectorAll('main > section'));
  var busy = false, tween = null, landed = 0, cur = 0, subs = [];

  function max(){ return root.scrollHeight - innerHeight; }
  function top(i){ return Math.min(secs[i].offsetTop, max()); }
  /* where the section's last screenful starts: the same as its top unless it is tall */
  function end(i){ var h = secs[i].offsetHeight; return h > innerHeight + 8 ? Math.min(secs[i].offsetTop + h - innerHeight, max()) : top(i); }
  function at(){ var y = scrollY + 3, n = 0; secs.forEach(function(s, i){ if(top(i) <= y) n = i; }); return n; }

  /* leaves at once, lands softly */
  function ease(t){ var io = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = 1 - Math.pow(1 - t, 3); return io * .6 + out * .4; }
  function glide(y, i, quick){
    if(tween) tween.kill();
    cur = i; subs.forEach(function(f){ f(i); });
    if(!g || reduce || quick === true){ scrollTo(0, y); busy = false; landed = performance.now(); return; }
    var o = { y: scrollY }; busy = true;
    tween = g.to(o, { y: y, duration: quick || .9, ease: ease, onUpdate: function(){ scrollTo(0, o.y); }, onComplete: function(){ scrollTo(0, y); busy = false; tween = null; landed = performance.now(); } });
  }
  /* true when the page took the step; false when the browser should scroll inside a tall section */
  function inside(d){ var i = at(); return d > 0 ? scrollY < end(i) - 3 && end(i) > top(i) : scrollY > top(i) + 3 && end(i) > top(i); }
  function step(d){
    var i = at() + d;
    if(d < 0 && scrollY > top(at()) + 3) i = at();
    if(i < 0 || i >= secs.length) return;
    glide(d < 0 ? end(i) : top(i), i);
  }

  /* menus, dialogs and anything with its own scrollbar keep the wheel */
  function own(el){
    if(document.querySelector('.calendly-overlay')) return true;
    for(; el && el !== document.body && el.nodeType === 1; el = el.parentNode){
      var o = getComputedStyle(el).overflowY;
      if((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 2) return true;
    }
    return false;
  }

  /* A trackpad keeps sending movement for a second after the fingers lift. That
     tail always slows down, so only a clear new push counts as the next gesture. */
  var last = 0, sum = 0, used = false, dir = 0, hist = [];
  addEventListener('wheel', function(e){
    if(!fine.matches || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || own(e.target)) return;
    var now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), a = Math.abs(d), s = d > 0 ? 1 : -1;
    var fresh = now - last > 170; last = now;
    if(fresh){ sum = 0; used = false; hist = []; }
    if(!busy && !used && inside(s)) return;      /* reading a tall section */
    e.preventDefault();
    hist = hist.filter(function(h){ return now - h.t < 220; });
    if(used && !busy && now - landed > 90){
      var old = hist.filter(function(h){ return now - h.t > 35; }).map(function(h){ return h.a; });
      var notch = a >= 80 && Math.abs(e.wheelDeltaY || 0) % 120 === 0 && Math.abs(e.wheelDeltaY) !== a * 3;
      if(s !== dir || notch || (old.length && a > Math.min.apply(0, old) * 1.8 + 12)){ used = false; sum = 0; if(inside(s)) return; }
    }
    hist.push({ t: now, a: a });
    if(busy || used) return;
    sum += d;
    if(Math.abs(sum) < 14) return;
    used = true; dir = s; step(s);
  }, { passive: false });

  addEventListener('keydown', function(e){
    if(!fine.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, k = e.key;
    if(/^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(t.tagName) || t.isContentEditable || (t.closest && t.closest('[role="menu"],[role="dialog"]'))) return;
    var space = k === ' ' && !/^(BUTTON|A|SUMMARY)$/.test(t.tagName);
    var d = k === 'ArrowDown' || k === 'PageDown' || (space && !e.shiftKey) ? 1 : k === 'ArrowUp' || k === 'PageUp' || (space && e.shiftKey) ? -1 : 0;
    if(k === 'Home' || k === 'End'){ e.preventDefault(); var i = k === 'Home' ? 0 : secs.length - 1; glide(top(i), i); return; }
    if(!d || (!busy && inside(d))) return;
    e.preventDefault(); if(!busy) step(d);
  });

  /* dragging the scrollbar or tabbing to a link can stop between two sections:
     finish the move to the nearer one */
  function settle(){
    if(busy || !fine.matches) return;
    var i = at(), y = scrollY;
    if(y >= top(i) - 3 && y <= end(i) + 3){ cur = i; return; }
    var n = Math.min(i + 1, secs.length - 1);
    if(y - end(i) > top(n) - y) glide(top(n), n, .45); else glide(end(i), i, .45);
  }
  if('onscrollend' in window) addEventListener('scrollend', settle);
  else { var idle; addEventListener('scroll', function(){ clearTimeout(idle); idle = setTimeout(settle, 220); }, { passive: true }); }
  var rs; addEventListener('resize', function(){ if(!fine.matches || busy) return; if(end(cur) === top(cur)) scrollTo(0, top(cur)); clearTimeout(rs); rs = setTimeout(settle, 160); });

  function mode(){ root.classList.toggle('pg', fine.matches); }
  mode(); fine.addEventListener('change', mode);

  window.__pager = {
    to: function(t, instant){
      var el = typeof t === 'string' ? document.querySelector(t) : t; if(!el) return false;
      if(fine.matches && secs.indexOf(el) < 0) el = el.closest('main > section') || el;   /* a link to a part of a section */
      var i = secs.indexOf(el);
      if(!fine.matches || i < 0) el.scrollIntoView({ behavior: instant || reduce ? 'auto' : 'smooth', block: 'start' });
      else { var far = Math.abs(i - at()); glide(top(i), i, instant ? true : Math.min(1.3, .9 + .1 * Math.max(0, far - 1))); }
      return true;
    },
    onmove: function(f){ subs.push(f); },
    get busy(){ return busy; }
  };

  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if(!a || !fine.matches || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var h = a.getAttribute('href'); if(h.length < 2 || !document.querySelector(h)) return;
    e.preventDefault(); history.pushState(null, '', '/' + h); window.__pager.to(h);
  });
  addEventListener('popstate', function(){ if(location.hash) window.__pager.to(location.hash); });
})();
