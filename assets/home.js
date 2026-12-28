/* Homepage shell: menu, jumps to a service card, booking links and the
   scroll reveals. The service carousel stays in index.html and offers
   window.__svc = { go, seen }. Every link here also works without this file. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.nav'), services = document.getElementById('services');

  /* the bar turns solid once the page moves */
  function bar(){ nav.classList.toggle('is-solid', scrollY > 24); }
  bar(); addEventListener('scroll', bar, { passive: true });

  /* the two drop-downs, ready-made and custom: click, or hover with a mouse */
  var hover = matchMedia('(hover: hover)');
  var drops = [].slice.call(document.querySelectorAll('.drop')).map(function(el){
    var d = { el: el, t: el.querySelector('button'), p: el.querySelector('.drop__p'), away: 0 };
    d.t.addEventListener('click', function(e){ e.stopPropagation(); openDrop(e.detail && el.matches(':hover') && hover.matches ? d : d.p.classList.contains('is-open') ? null : d); });
    el.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') openDrop(d); });
    el.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse') d.away = setTimeout(function(){ openDrop(null); }, 180); });
    el.addEventListener('focusout', function(e){ if(!el.contains(e.relatedTarget) && d.p.classList.contains('is-open') && !el.matches(':hover')) openDrop(null); });
    /* the preview card follows the item under the pointer or the keyboard */
    var pv = [].slice.call(el.querySelectorAll('.pv'));
    function show(e){ var a = e.target.closest('.sv'); if(a) pv.forEach(function(f){ f.classList.toggle('on', f.getAttribute('data-pv') === a.getAttribute('data-jump')); }); }
    d.p.addEventListener('pointerover', show); d.p.addEventListener('focusin', show);
    return d;
  });
  function openDrop(on){ drops.forEach(function(d){ clearTimeout(d.away); d.p.classList.toggle('is-open', d === on); d.t.setAttribute('aria-expanded', d === on); }); }
  document.addEventListener('click', function(e){ if(!e.target.closest('.drop')) openDrop(null); });

  /* phone menu */
  var bt = document.getElementById('burger'), sh = document.getElementById('menuSheet');
  function sheet(on){ sh.classList.toggle('is-open', on); bt.setAttribute('aria-expanded', on); bt.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); document.documentElement.style.overflow = on ? 'hidden' : ''; }
  bt.addEventListener('click', function(){ sheet(!sh.classList.contains('is-open')); });
  sh.addEventListener('click', function(e){ if(e.target.closest('a')) sheet(false); });
  matchMedia('(min-width:1021px)').addEventListener('change', function(m){ if(m.matches) sheet(false); });
  addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    drops.forEach(function(d){ if(d.p.classList.contains('is-open')){ openDrop(null); d.t.focus(); } });
    if(sh.classList.contains('is-open')){ sheet(false); bt.focus(); }
  });

  /* a service link brings its card up: /?s=bell and friends */
  function jump(s, instant){
    if(s === 'work'){ if(window.__work && window.__work.group) window.__work.group('web'); return window.__pager.to('#work', instant); }
    if(!window.__svc || !window.__svc.go(s, instant)) return false;
    return window.__pager.to(services, instant);
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest('[data-jump]');
    if(!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if(jump(a.getAttribute('data-jump'))){
      e.preventDefault(); openDrop(null);
      try{ history.replaceState(null, '', '/?s=' + a.getAttribute('data-jump')); }catch(err){}
    }
  });
  var s = new URLSearchParams(location.search).get('s');
  /* a section link replaces the card in the address, so a reload lands right */
  addEventListener('hashchange', function(){ if(location.search.indexOf('s=') > 0 && location.hash) try{ history.replaceState(null, '', '/' + location.hash); }catch(err){} });
  if(s && !location.hash){
    var land = function(){ jump(s, true); };
    land(); if(document.readyState !== 'complete') addEventListener('load', land, { once: true });
  }

  /* the map: six of the 100 dots light up, a new six every few seconds, to show
     the 6% as a share. Hovering or tapping a dot names the place and its count. */
  var map = document.getElementById('usm');
  if(map){
    var svg = map.querySelector('svg'), pts = [].slice.call(map.querySelectorAll('.usm__d circle')), tip = map.querySelector('.usm__tip'), cur = null, beat = 0;
    function light(){
      var pool = pts.slice(), on = [];
      while(on.length < 6) on.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
      pts.forEach(function(c){ c.classList.toggle('hot', on.indexOf(c) > -1); });
    }
    if(!reduce && 'IntersectionObserver' in window) new IntersectionObserver(function(es){
      clearInterval(beat); if(es[es.length - 1].isIntersecting) beat = setInterval(light, 2800);
    }).observe(svg);
    function near(e){
      var b = svg.getBoundingClientRect(), k = 975 / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k, best = null, d = 1e9;
      pts.forEach(function(c){ var q = Math.hypot(c.cx.baseVal.value - x, c.cy.baseVal.value - y) - c.r.baseVal.value; if(q < d){ d = q; best = c; } });
      show(d < 12 * k ? best : null, b, k);
    }
    function show(c, b, k){
      if(c === cur) return;
      if(cur) cur.classList.remove('at');
      cur = c; tip.classList.toggle('on', !!c); if(!c) return;
      c.classList.add('at');
      tip.textContent = c.getAttribute('data-n') + ': ' + c.getAttribute('data-c') + ' marketing managers';
      var x = c.cx.baseVal.value / k, y = (c.cy.baseVal.value - c.r.baseVal.value) / k - tip.offsetHeight - 8;
      tip.style.transform = 'translate(' + Math.max(0, Math.min(b.width - tip.offsetWidth, x - tip.offsetWidth / 2)) + 'px,' + y + 'px)';
    }
    svg.addEventListener('pointermove', near); svg.addEventListener('pointerdown', near);
    svg.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse') show(null); });
  }

})();
